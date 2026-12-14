<script lang="ts">
  import { iffy } from "$lib/utils/function/iffy";
  import type { Observable } from "rxjs";

  const {
    factory,
    output,
    waitFor = (response) => !!response,
  }: {
    factory: () => Observable<unknown>;
    output: (value: unknown) => void;
    waitFor?: (response: unknown) => boolean;
  } = $props();

  iffy(() =>
    factory().subscribe((result) => {
      if (!waitFor(result)) {
        return;
      }

      output(result);
    }),
  );
</script>
