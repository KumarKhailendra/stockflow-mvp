"use client";

type DeleteConfirmationModalProps = {
  productName?: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteConfirmationModal({
  productName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmationModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-zinc-950">
          Delete product
        </h2>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          Are you sure you want to delete this product?
          {productName ? (
            <>
              {" "}
              <span className="font-medium text-zinc-950">{productName}</span>
              {" "}will be permanently removed.
            </>
          ) : null}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            className="h-10 rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="h-10 rounded-md bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting ? "Deleting..." : "Confirm delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
