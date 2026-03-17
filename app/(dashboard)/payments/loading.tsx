export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-28 mb-2"></div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="shrink-0 h-8 w-20 bg-gray-200 rounded-full"></div>
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl border p-4 h-20"></div>
        ))}
      </div>
      <div className="bg-white rounded-xl border h-64"></div>
    </div>
  )
}
