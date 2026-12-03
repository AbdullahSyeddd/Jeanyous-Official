
import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

export default function ProductImageUpload({
  label,
  value,
  onChange,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadImage(file: File) {
    setError("");

    if (
      !["image/jpeg", "image/png", "image/webp"]
        .includes(file.type)
    ) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Maximum image size is 5 MB.");
      return;
    }

    setUploading(true);

    try {
      const base64 = await new Promise<string>(
        (resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            const result = String(reader.result);
            resolve(result.split(",")[1]);
          };

          reader.onerror = reject;
          reader.readAsDataURL(file);
        }
      );

      const response = await fetch(
        "/api/images/upload",
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ base64 }),
        }
      );

      const data = await response.json();

      if (
        !response.ok ||
        !data.success ||
        typeof data.url !== "string"
      ) {
        throw new Error(
          data.error || "Image upload failed."
        );
      }

      onChange(data.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload image."
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-noir">
        {label}
      </p>

      <div className="relative flex min-h-48 items-center justify-center overflow-hidden border border-dashed border-burgundy/30 bg-ivory">
        {value ? (
          <>
            <img
              src={value}
              alt={label}
              className="h-48 w-full object-contain"
            />

            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => onChange("")}
              aria-label="Remove image"
              className="absolute right-2 top-2 bg-noir p-2 text-white"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <div className="p-6 text-center text-noir/60">
            <ImagePlus
              size={32}
              className="mx-auto mb-3"
            />
            <p className="text-sm">
              No image selected
            </p>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled || uploading}
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) {
            void uploadImage(file);
          }
        }}
      />

      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 bg-burgundy px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        <Upload size={16} />
        {uploading ? "Uploading..." : "Choose File"}
      </button>

      <p className="text-center text-xs text-noir/50">
        JPG, PNG, WebP · Maximum 5 MB
      </p>

      <p className="text-center text-xs text-noir/50">
        OR ENTER IMAGE URL
      </p>

      <input
        type="text"
        value={value}
        disabled={disabled || uploading}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://example.com/image.jpg"
        className="w-full border border-burgundy/20 bg-white px-4 py-3 text-sm"
      />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
