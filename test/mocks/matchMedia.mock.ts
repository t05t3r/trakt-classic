import { FakeMediaQueryList } from '$test/beds/css/FakeMediaQueryList.ts';

globalThis.matchMedia = (query) => new FakeMediaQueryList(query, () => false);
