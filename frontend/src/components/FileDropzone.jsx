import { UploadCloud, X } from "lucide-react";

export function FileDropzone({ files, setFiles, max = 4 }) {
  function add(next) {
    const pdfs = Array.from(next).filter((file) => file.type === "application/pdf").slice(0, max - files.length);
    setFiles([...files, ...pdfs]);
  }

  return (
    <div
      className="rounded-lg border-2 border-dashed border-campus/30 bg-white/70 p-6 text-center dark:bg-white/5"
      onDrop={(event) => { event.preventDefault(); add(event.dataTransfer.files); }}
      onDragOver={(event) => event.preventDefault()}
    >
      <UploadCloud className="mx-auto text-campus" size={34} />
      <p className="mt-2 font-bold">Drop PDFs here</p>
      <p className="text-sm text-black/55 dark:text-white/60">Upload up to {max} PDF files</p>
      <label className="btn-primary mt-4 cursor-pointer">
        Browse PDFs
        <input type="file" accept="application/pdf" multiple hidden onChange={(event) => add(event.target.files)} />
      </label>
      <div className="mt-4 grid gap-2">
        {files.map((file, index) => (
          <div key={file.name} className="flex items-center justify-between rounded-md bg-white px-3 py-2 text-sm shadow-sm dark:bg-white/10">
            <span>{file.name}</span>
            <button onClick={() => setFiles(files.filter((_, i) => i !== index))} aria-label="Remove file"><X size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
