declare module 'html2pdf.js' {
  interface Html2PdfWorker {
    set(opt: Record<string, unknown>): Html2PdfWorker;
    from(src: HTMLElement | string): Html2PdfWorker;
    toPdf(): Html2PdfWorker;
    toCanvas(): Html2PdfWorker;
    get(key: 'pdf'): Promise<{
      addPage(format: [number, number], orientation: string): void;
      addImage(
        imageData: string,
        format: string,
        x: number,
        y: number,
        w: number,
        h: number
      ): void;
      save(filename: string): void;
    }>;
    get(key: 'canvas'): Promise<HTMLCanvasElement>;
    save(): Promise<void>;
  }

  function html2pdf(): Html2PdfWorker;
  export default html2pdf;
}
