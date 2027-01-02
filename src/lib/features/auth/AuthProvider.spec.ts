import { goto } from '$app/navigation';
import { time } from '$lib/utils/timing/time.ts';
import { ExtendedUserSettingsResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { USER_SETTINGS_URL } from '$mocks/data/users/USER_SETTINGS_URL.ts';
import { server } from '$mocks/server.ts';
import SignedInPage from '$test/beds/auth/SignedInPage.svelte';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { observeMutations } from '$test/beds/dom/observeMutations.ts';
import { setVisibility } from '$test/beds/environment/setVisibility.ts';
import { ageLoadedData } from '$test/beds/query/ageLoadedData.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { serveRejectedToken } from '$test/beds/request/serveRejectedToken.ts';
import { dispatchPageShow } from '$test/beds/url/dispatchPageShow.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { startNavigation } from '$test/beds/url/startNavigation.ts';
import { stubLocation } from '$test/beds/url/stubLocation.ts';
import { fireEvent, screen, waitFor } from '@testing-library/svelte';
import { http, HttpResponse, type HttpResponseResolver } from 'msw';
import { flushSync } from 'svelte';
import { describe, expect, it } from 'vitest';
import { expireSession } from './sessionExpired.ts';

function matchesIn(
  record: MutationRecord,
  matches: (element: Element) => boolean,
): ReadonlyArray<Element> {
  if (record.type === 'attributes') {
    return record.target instanceof Element && matches(record.target)
      ? [record.target]
      : [];
  }

  return [...record.addedNodes]
    .filter((node) => node instanceof Element)
    .flatMap((element) => [element, ...element.querySelectorAll('*')])
    .filter(matches);
}

// Each element that matches from now on: one already there, one an attribute change makes match, and one that leaves again.
function recordMatching(
  matches: (element: Element) => boolean,
): ReadonlyArray<Element> {
  const seen = [...document.body.querySelectorAll('*')].filter(matches);
  observeMutations((records) => {
    seen.push(...records.flatMap((record) => matchesIn(record, matches)));
  });

  return seen;
}

function recordAlerts(): ReadonlyArray<Element> {
  return recordMatching((element) => element.getAttribute('role') === 'alert');
}

async function renderRateLimited(answer?: HttpResponseResolver) {
  failOnce(USER_SETTINGS_URL, rateLimited());
  renderComponent(SignedInPage, { props: {} });
  const retry = await screen.findByRole('button', { name: 'Retry' });

  return {
    retry,
    settings: holdRequest({ method: 'get', url: USER_SETTINGS_URL, answer }),
  };
}

type RateLimitedBox = Awaited<ReturnType<typeof renderRateLimited>>;

const START_PAGE = '/calendar?week=1';
const START_PAGE_RETURN_TO = '%2Fcalendar%3Fweek%3D1';

// The stubbed location keeps the URL it finds, so it comes after `step` moves the window.
function expireSessionAfter(step?: () => void) {
  openAt(START_PAGE);
  renderComponent(SignedInPage, { props: {} });
  step?.();
  const location = stubLocation();

  expireSession();

  return location;
}

describe('component: AuthProvider', () => {
  it('should render its children while the user loads', async () => {
    const settings = holdRequest({ method: 'get', url: USER_SETTINGS_URL });
    renderComponent(SignedInPage, { props: {} });

    await settings.requested;

    expect(screen.getByText('Calendar')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each([
    { failure: 'fails to load', answer: notFound },
    { failure: 'is rate-limited', answer: rateLimited() },
  ])(
    'should replace its children with the account box when the user $failure',
    async ({ answer }) => {
      server.use(http.get(USER_SETTINGS_URL, answer));
      renderComponent(SignedInPage, { props: {} });

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(screen.queryByText('Calendar')).toBeNull();
    },
  );

  it('should restore its children once a retry loads the user', async () => {
    failOnce(USER_SETTINGS_URL);
    renderComponent(SignedInPage, { props: {} });

    await fireEvent.click(
      await screen.findByRole('button', { name: 'Retry' }),
    );

    expect(await screen.findByText('Calendar')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each([
    {
      refetch: 'its retries run',
      start: async ({ retry, settings }: RateLimitedBox) => {
        await fireEvent.click(retry);
        await settings.requested;
        await fireEvent.click(retry);
      },
    },
    {
      refetch: 'a window focus refetches',
      start: async ({ settings }: RateLimitedBox) => {
        setVisibility('visible');
        await settings.requested;
      },
    },
  ])(
    'should keep the alert as it was while $refetch with no user loaded',
    async ({ start }) => {
      const box = await renderRateLimited();
      const { retry, settings } = box;

      await start(box);
      await waitNegativeClaim();

      expect(screen.getByRole('heading', { level: 1 }))
        .toHaveTextContent('Too many requests');
      expect(screen.getByRole('alert')).toContainElement(retry);
      expect(screen.queryByText('Calendar')).toBeNull();

      settings.release();

      expect(await screen.findByText('Calendar')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).toBeNull();
    },
  );

  it('should show the new error once a retry fails otherwise with no user loaded', async () => {
    const { retry, settings } = await renderRateLimited(notFound);

    await fireEvent.click(retry);
    await settings.requested;
    await waitNegativeClaim();

    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveTextContent('Too many requests');
    expect(screen.queryByText('Calendar')).toBeNull();

    settings.release();

    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1 }))
        .toHaveTextContent('Something went wrong')
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your Trakt account could not be loaded. Try again in a moment.',
    );
    expect(screen.queryByText('Calendar')).toBeNull();
  });

  it.each([
    { failure: '404', answer: notFound },
    {
      failure: '500',
      answer: () => new HttpResponse(null, { status: 500 }),
    },
    { failure: '429', answer: rateLimited() },
  ])(
    'should keep its children on screen when a refetch fails with $failure and the user loaded',
    async ({ answer }) => {
      const { userLoaded, hooks } = renderComponent(SignedInPage, {
        props: {},
        factory: useWaitForQueriesIdle,
      });
      await userLoaded;
      const calendar = screen.getByText('Calendar');
      ageLoadedData(time.hours(4));
      const settings = holdRequest({
        method: 'get',
        url: USER_SETTINGS_URL,
        answer,
      });

      setVisibility('visible');
      await settings.requested;
      settings.release();
      await (await hooks)();
      await waitNegativeClaim();

      expect(screen.queryByRole('alert')).toBeNull();
      expect(screen.getByText('Calendar')).toBe(calendar);
    },
  );

  describe('when a refetch finds the token lapsed with the user loaded', () => {
    // The renewal fails otherwise than with a 401, so the read gets the 401 and the Session stays.
    async function renderLapsed() {
      const { userLoaded, hooks } = renderComponent(SignedInPage, {
        props: {},
        factory: useWaitForLateRequests,
      });
      await userLoaded;
      ageLoadedData(time.hours(4));
      serveRejectedToken({
        method: 'get',
        url: USER_SETTINGS_URL,
        refresh: () => new HttpResponse(null, { status: 503 }),
      });

      setVisibility('visible');

      return {
        retry: await screen.findByRole('button', { name: 'Retry' }),
        waitForLateRequests: await hooks,
      };
    }

    function holdSettings() {
      return holdRequest({
        method: 'get',
        url: USER_SETTINGS_URL,
        answer: () => HttpResponse.json(ExtendedUserSettingsResponseMock),
      });
    }

    it('should replace its children with the account box and its Retry', async () => {
      const { retry } = await renderLapsed();

      expect(screen.getByRole('alert')).toContainElement(retry);
      expect(screen.queryByText('Calendar')).toBeNull();
    });

    it('should restore its children once a retry loads the user', async () => {
      const { retry } = await renderLapsed();
      const settings = holdSettings();

      await fireEvent.click(retry);
      settings.release();

      expect(await screen.findByText('Calendar')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('should keep the account box up with the new error once a retry fails otherwise', async () => {
      const { retry } = await renderLapsed();
      const settings = holdRequest({
        method: 'get',
        url: USER_SETTINGS_URL,
        answer: rateLimited(),
      });

      await fireEvent.click(retry);
      await settings.requested;
      settings.release();

      await waitFor(() =>
        expect(screen.getByRole('heading', { level: 1 }))
          .toHaveTextContent('Too many requests')
      );
      expect(screen.getByRole('alert')).toContainElement(retry);
      expect(screen.queryByText('Calendar')).toBeNull();
    });

    it('should start no new request on a second Retry while the first runs', async () => {
      const { retry, waitForLateRequests } = await renderLapsed();
      const settings = holdSettings();
      await fireEvent.click(retry);
      await settings.requested;

      const requests = await captureRequests(async () => {
        await fireEvent.click(retry);
        settings.release();
        await waitForLateRequests();
      }, { pathIncludes: '/users/settings' });

      expect(requests).toEqual([]);
    });
  });

  describe('once the Session has expired', () => {
    function serveExpiredSession() {
      serveRejectedToken({
        method: 'get',
        url: USER_SETTINGS_URL,
        refresh: () => new HttpResponse(null, { status: 401 }),
      });
    }

    it('should load the Login Page with no account box with the user loaded', async () => {
      const location = stubLocation();
      const { userLoaded, hooks } = renderComponent(SignedInPage, {
        props: {},
        factory: useWaitForLateRequests,
      });
      await userLoaded;
      ageLoadedData(time.hours(4));
      serveExpiredSession();
      const alerts = recordAlerts();

      setVisibility('visible');
      await waitFor(() => expect(location.assign).toHaveBeenCalledOnce());
      await (await hooks)();

      expect(alerts).toEqual([]);
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('should load the Login Page with no account box with no user loaded', async () => {
      const location = stubLocation();
      serveExpiredSession();
      const alerts = recordAlerts();

      const { hooks } = renderComponent(SignedInPage, {
        props: {},
        factory: useWaitForLateRequests,
      });
      await waitFor(() => expect(location.assign).toHaveBeenCalledOnce());
      await (await hooks)();

      expect(alerts).toEqual([]);
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('should keep an account box already up, with no children, until the Login Page loads', async () => {
      const location = stubLocation();
      failOnce(USER_SETTINGS_URL, rateLimited());
      const { hooks } = renderComponent(SignedInPage, {
        props: {},
        factory: useWaitForLateRequests,
      });
      const alert = await screen.findByRole('alert');
      const waitForLateRequests = await hooks;
      const children = recordMatching((element) =>
        element.matches('span') && element.textContent === 'Calendar'
      );

      const requests = await captureRequests(async () => {
        expireSession();
        await waitForLateRequests();
      });

      expect(location.assign).toHaveBeenCalledOnce();
      expect(screen.getByRole('alert')).toBe(alert);
      expect(children).toEqual([]);
      expect(requests).toEqual([]);
    });
  });

  it('should load the Login Page with the return path and the expired notice', () => {
    const location = expireSessionAfter();

    expect(location.assign).toHaveBeenCalledWith(
      `/?returnTo=${START_PAGE_RETURN_TO}&error=expired`,
    );
    expect(goto).not.toHaveBeenCalled();
  });

  it.each(
    [
      {
        navigation: 'link',
        opening: 'its target',
        to: '/movies/heretic-2024?tab=comments#comments',
        returnTo: '%2Fmovies%2Fheretic-2024%3Ftab%3Dcomments',
      },
      {
        navigation: 'popstate',
        opening: 'the history entry it opens',
        to: '/shows/silo?fade=watched',
        returnTo: '%2Fshows%2Fsilo%3Ffade%3Dwatched',
      },
    ] as const,
  )(
    'should return to $opening when the Session expires during a $navigation navigation',
    ({ navigation, to, returnTo }) => {
      const location = expireSessionAfter(() =>
        startNavigation(navigation, to)
      );

      expect(location.assign).toHaveBeenCalledWith(
        `/?returnTo=${returnTo}&error=expired`,
      );
    },
  );

  it('should return to the current page once a navigation has landed', () => {
    const location = expireSessionAfter(() => {
      const navigation = startNavigation(
        'link',
        '/movies/heretic-2024?tab=comments',
      );
      // Lets an effect see the target, as one would while SvelteKit awaits the `load`.
      flushSync();
      navigation.land();
      // After landing, an in-page replace moves `page.url` off the target.
      openAt('/movies/heretic-2024?tab=reviews');
    });

    expect(location.assign).toHaveBeenCalledWith(
      '/?returnTo=%2Fmovies%2Fheretic-2024%3Ftab%3Dreviews&error=expired',
    );
  });

  it('should load the Login Page when the Session expired before it mounted', () => {
    openAt('/movies/heretic-2024?tab=comments');
    const location = stubLocation();
    expireSession();

    renderComponent(SignedInPage, { props: {} });

    expect(location.assign).toHaveBeenCalledWith(
      '/?returnTo=%2Fmovies%2Fheretic-2024%3Ftab%3Dcomments&error=expired',
    );
  });

  it('should load the Login Page once when several requests find the Session expired', () => {
    const location = expireSessionAfter();

    expireSession();

    expect(location.assign).toHaveBeenCalledOnce();
  });

  it('should reload a page restored from the back/forward cache after an expiry', () => {
    const location = expireSessionAfter();

    dispatchPageShow({ persisted: true });

    expect(location.reload).toHaveBeenCalledOnce();
  });

  it('should not reload on a pageshow that is not a back/forward cache restore', () => {
    const location = expireSessionAfter();

    dispatchPageShow({ persisted: false });

    expect(location.reload).not.toHaveBeenCalled();
  });

  it('should not reload a page restored from the back/forward cache without an expiry', () => {
    const location = stubLocation();
    renderComponent(SignedInPage, { props: {} });

    dispatchPageShow({ persisted: true });

    expect(location.reload).not.toHaveBeenCalled();
  });
});
