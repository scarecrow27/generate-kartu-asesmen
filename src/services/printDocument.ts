export async function waitForImagesInPrintRoot(): Promise<void> {
  const printRoot = document.querySelector('.print-root');
  if (!printRoot) return;

  const images = Array.from(printRoot.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, 3000);
          img.addEventListener(
            'load',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
          img.addEventListener(
            'error',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
      }
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // Ignore decode failures for broken/inline images
        }
      }
    })
  );
}

export async function triggerNativePrint(): Promise<void> {
  await waitForImagesInPrintRoot();
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => resolve());
  });
  window.print();
}
