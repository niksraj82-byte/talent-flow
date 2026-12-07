import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Candidate, Requisition } from '../types/recruitment';
import { computeReports, downloadCsv } from '../utils/recruitmentLogic';
import { RequisitionStatusLabel } from './StatusTag';

interface ReportsViewProps {
  requisitions: Requisition[];
  candidates: Candidate[];
}

export function ReportsView({ requisitions, candidates }: ReportsViewProps) {
  const reports = useMemo(
    () => computeReports(requisitions, candidates),
    [requisitions, candidates]
  );

  function handleExportReport1() {
    const headers = [
      'Requisition ID',
      'Title',
      'Department',
      'Status',
      'Openings',
      'Applied',
      'Screening',
      'Interview',
      'Offer',
      'Hired',
      'Rejected',
      'Total',
    ];
    const rows = reports.reqRows.map((r) => [
      r.requisitionId,
      r.title,
      r.department,
      r.status,
      r.openings,
      r.Applied,
      r.Screening,
      r.Interview,
      r.Offer,
      r.Hired,
      r.Rejected,
      r.total,
    ]);
    rows.push([
      'TOTAL',
      '',
      '',
      '',
      reports.reqTotals.openings,
      reports.reqTotals.Applied,
      reports.reqTotals.Screening,
      reports.reqTotals.Interview,
      reports.reqTotals.Offer,
      reports.reqTotals.Hired,
      reports.reqTotals.Rejected,
      reports.reqTotals.total,
    ]);
    downloadCsv('talentflow_candidates_by_requisition_stage.csv', headers, rows);
  }

  function handleExportReport2() {
    const headers = [
      'Source',
      'Applicants',
      'In Process',
      'Hired',
      'Rejected',
      'Hire Conversion %',
    ];
    const rows = reports.sourceRows.map((s) => [
      s.source,
      s.applicants,
      s.inProcess,
      s.hired,
      s.rejected,
      `${s.conversionPct.toFixed(1)}%`,
    ]);
    rows.push([
      'TOTAL',
      reports.sourceTotals.applicants,
      reports.sourceTotals.inProcess,
      reports.sourceTotals.hired,
      reports.sourceTotals.rejected,
      `${reports.sourceTotals.conversionPct.toFixed(1)}%`,
    ]);
    downloadCsv('talentflow_source_conversion_report.csv', headers, rows);
  }

  function handleExportDaysToHire() {
    const headers = [
      'Candidate ID',
      'Candidate Name',
      'Requisition ID',
      'Requisition Title',
      'Approval Date',
      'Acceptance Date',
      'Days to Hire',
    ];
    const rows: Array<Array<string | number>> = reports.daysToHireRows.map((d) => [
      d.candidateId,
      d.candidateName,
      d.requisitionId,
      d.requisitionTitle,
      d.approvalDate,
      d.acceptanceDate,
      d.daysToHire,
    ]);
    if (reports.avgDaysToHire !== null) {
      rows.push([
        'AVERAGE',
        '',
        '',
        '',
        '',
        '',
        reports.avgDaysToHire.toFixed(1),
      ]);
    }
    downloadCsv('talentflow_days_to_hire.csv', headers, rows);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Recruitment Reports
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Live calculations from current requisition and candidate records.
          </p>
        </div>

        <div className="flex items-center gap-6 bg-white border border-slate-200 rounded-xl px-5 py-3">
          <div>
            <p className="text-xs text-slate-500">Avg. Days to Hire</p>
            <p className="font-display text-lg font-bold font-mono tabular-nums text-slate-900">
              {reports.avgDaysToHire !== null
                ? `${reports.avgDaysToHire.toFixed(1)} days`
                : '—'}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500">Overall Conversion</p>
            <p className="font-display text-lg font-bold font-mono tabular-nums text-slate-900">
              {reports.sourceTotals.conversionPct.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Report 1: Requisition & Stage Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              1. Candidates by Requisition and Stage
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Headcount distribution across every pipeline stage with requisition totals
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportReport1}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Req ID</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-3 text-right">Openings</th>
                <th className="py-3 px-3 text-right">Applied</th>
                <th className="py-3 px-3 text-right">Screening</th>
                <th className="py-3 px-3 text-right">Interview</th>
                <th className="py-3 px-3 text-right">Offer</th>
                <th className="py-3 px-3 text-right">Hired</th>
                <th className="py-3 px-3 text-right">Rejected</th>
                <th className="py-3 px-5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.reqRows.map((row) => (
                <tr key={row.requisitionId} className="hover:bg-slate-50/80">
                  <td className="py-3 px-5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                    {row.requisitionId}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{row.title}</div>
                    <div className="text-xs text-slate-500">{row.department}</div>
                  </td>
                  <td className="py-3 px-4">
                    <RequisitionStatusLabel status={row.status} />
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.openings}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.Applied}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.Screening}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.Interview}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                    {row.Offer}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-emerald-700">
                    {row.Hired}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-red-700">
                    {row.Rejected}
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                <td colSpan={3} className="py-3 px-5 text-xs uppercase tracking-wide text-slate-600">
                  Totals
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums">
                  {reports.reqTotals.openings}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums">
                  {reports.reqTotals.Applied}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums">
                  {reports.reqTotals.Screening}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums">
                  {reports.reqTotals.Interview}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums">
                  {reports.reqTotals.Offer}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-700">
                  {reports.reqTotals.Hired}
                </td>
                <td className="py-3 px-3 text-right font-mono tabular-nums text-red-700">
                  {reports.reqTotals.Rejected}
                </td>
                <td className="py-3 px-5 text-right font-mono tabular-nums">
                  {reports.reqTotals.total}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Report 2: Source Conversion */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              2. Candidate Performance by Source
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Hire conversion % = Hired / Applicants
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportReport2}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Source</th>
                <th className="py-3 px-4 text-right">Applicants</th>
                <th className="py-3 px-4 text-right">In Process</th>
                <th className="py-3 px-4 text-right">Hired</th>
                <th className="py-3 px-4 text-right">Rejected</th>
                <th className="py-3 px-5 text-right">Hire Conversion %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.sourceRows.map((row) => (
                <tr key={row.source} className="hover:bg-slate-50/80">
                  <td className="py-3 px-5 font-medium text-slate-900">{row.source}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                    {row.applicants}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {row.inProcess}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-emerald-700">
                    {row.hired}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700">
                    {row.rejected}
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-slate-900">
                    {row.conversionPct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                <td className="py-3 px-5 text-xs uppercase tracking-wide text-slate-600">
                  Totals
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {reports.sourceTotals.applicants}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">
                  {reports.sourceTotals.inProcess}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">
                  {reports.sourceTotals.hired}
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-red-700">
                  {reports.sourceTotals.rejected}
                </td>
                <td className="py-3 px-5 text-right font-mono tabular-nums">
                  {reports.sourceTotals.conversionPct.toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Report 3: Days to Hire */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              3. Days to Hire
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Acceptance date minus requisition approval date for all Hired candidates
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportDaysToHire}
            disabled={reports.daysToHireRows.length === 0}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-left text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Candidate ID</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Requisition</th>
                <th className="py-3 px-4">Approval Date</th>
                <th className="py-3 px-4">Acceptance Date</th>
                <th className="py-3 px-5 text-right">Days to Hire</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.daysToHireRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-5 text-center text-sm text-slate-500">
                    No hired candidates recorded yet.
                  </td>
                </tr>
              ) : (
                reports.daysToHireRows.map((row) => (
                  <tr key={row.candidateId} className="hover:bg-slate-50/80">
                    <td className="py-3 px-5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                      {row.candidateId}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {row.candidateName}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-xs text-slate-700">
                        {row.requisitionId}
                      </span>
                      <span className="text-xs text-slate-500">
                        {' '}
                        · {row.requisitionTitle}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {row.approvalDate}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {row.acceptanceDate}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums font-medium text-slate-900">
                      {row.daysToHire} days
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {reports.avgDaysToHire !== null && (
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                  <td
                    colSpan={5}
                    className="py-3 px-5 text-xs uppercase tracking-wide text-slate-600"
                  >
                    Average Days to Hire ({reports.daysToHireRows.length} hires)
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums">
                    {reports.avgDaysToHire.toFixed(1)} days
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}
