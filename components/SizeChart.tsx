import { sizeChart } from "@/lib/catalog";

export function SizeChart() {
  return (
    <section id="size-guide" className="bg-white py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
            Find your fit
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-ink">Size chart</h2>
          <p className="mt-3 text-sm leading-7 text-neutral-600">
            Measure around your head, just above the eyebrows and ears. If you
            are between sizes, choose the larger size for a relaxed fit.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {sizeChart.map((row) => (
            <div
              key={row.size}
              className="border border-neutral-200 bg-neutral-50 px-4 py-5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">
                Size {row.size}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">{row.fit}</p>
              <p className="mt-3 text-sm text-neutral-600">{row.inches} in</p>
              <p className="text-sm text-neutral-600">{row.cm} cm</p>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-hidden border border-neutral-200">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="bg-ink text-xs uppercase tracking-[0.12em] text-white">
              <tr>
                <th className="px-2 py-3 font-semibold sm:px-4">Size</th>
                <th className="px-2 py-3 font-semibold sm:px-4">Head (in)</th>
                <th className="px-2 py-3 font-semibold sm:px-4">Head (cm)</th>
                <th className="px-2 py-3 font-semibold sm:px-4">Fit</th>
              </tr>
            </thead>
            <tbody>
              {sizeChart.map((row, index) => (
                <tr
                  key={row.size}
                  className={index % 2 === 0 ? "bg-white" : "bg-neutral-50"}
                >
                  <td className="px-2 py-3 font-semibold text-ink sm:px-4">{row.size}</td>
                  <td className="px-2 py-3 text-neutral-700 sm:px-4">{row.inches}</td>
                  <td className="px-2 py-3 text-neutral-700 sm:px-4">{row.cm}</td>
                  <td className="px-2 py-3 text-neutral-700 sm:px-4">{row.fit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
