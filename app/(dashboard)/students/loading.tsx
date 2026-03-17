export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-8 bg-gray-200 rounded w-24"></div>
        <div className="h-9 bg-gray-200 rounded w-36"></div>
      </div>
      <div className="bg-white rounded-xl border p-4 h-96"></div>
    </div>
  )
}
