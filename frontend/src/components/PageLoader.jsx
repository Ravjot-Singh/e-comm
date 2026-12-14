import { StoreIcon } from 'lucide-react';

function PageLoader() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-base-100 font-sans" role="status">
      <span className="flex size-12 animate-pulse items-center justify-center rounded-xl bg-primary text-primary-content">
        <StoreIcon className="size-6" aria-hidden />
      </span>
      <span className="loading loading-dots loading-md text-primary" aria-label="Loading" />
    </div>
  )
}

export default PageLoader
