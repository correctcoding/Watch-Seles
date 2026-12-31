// Global loading state: a simple gold spinner.
export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status">
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-gold"
        aria-hidden
      />
      <span className="sr-only">লোড হচ্ছে...</span>
    </div>
  );
}
