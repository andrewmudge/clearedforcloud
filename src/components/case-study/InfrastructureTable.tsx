export function InfrastructureTable({
  items,
}: {
  items: { service: string; purpose: string }[];
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Cloud services and what each one does
        </caption>
        <thead className="bg-sunken">
          <tr>
            <th scope="col" className="label-mono px-5 py-3 font-normal">
              Service
            </th>
            <th scope="col" className="label-mono px-5 py-3 font-normal">
              Role in the system
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((item) => (
            <tr key={item.service} className="align-top">
              <th
                scope="row"
                className="px-5 py-3 font-medium whitespace-nowrap text-ink"
              >
                {item.service}
              </th>
              <td className="px-5 py-3 text-ink-muted">{item.purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
