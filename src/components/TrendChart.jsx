import { LineChart, Line } from './charts/line-chart';
import { Grid } from './charts/grid';
import { XAxis } from './charts/x-axis';
import { YAxis } from './charts/y-axis';
import { PointLabels } from './charts/point-labels';
import { ChartTooltip } from './charts/tooltip';

// 연도별 표준점수 합계 추이 차트
export default function TrendChart({ results }) {
  const sorted = [...results].sort((a, b) => a.year - b.year);
  const chartData = sorted
    .filter((r) => r.eon && r.chu && r.eon.std !== null && r.chu.std !== null)
    .map((r) => ({
      date: new Date(r.year, 0, 1),
      year: r.year,
      total: r.eon.std + r.chu.std,
      eon: r.eon.std,
      chu: r.chu.std,
    }));

  if (!chartData.length) return null;

  const totals = chartData.map((d) => d.total);
  const dataMax = Math.max(...totals);
  const dataMin = Math.min(...totals);
  const maxPoint = chartData.find((d) => d.total === dataMax);
  const minPoint = chartData.find((d) => d.total === dataMin);

  return (
    <>
      <dl className="metrics chart-metrics" aria-live="polite">
        <div className="metric">
          <dt className="metric-label">최고</dt>
          <dd className="metric-value">{dataMax.toFixed(1)}<span className="metric-sub"> {maxPoint.year}</span></dd>
        </div>
        <div className="metric">
          <dt className="metric-label">최저</dt>
          <dd className="metric-value">{dataMin.toFixed(1)}<span className="metric-sub"> {minPoint.year}</span></dd>
        </div>
        <div className="metric">
          <dt className="metric-label">변동폭</dt>
          <dd className="metric-value">{(dataMax - dataMin).toFixed(1)}</dd>
        </div>
      </dl>
      <div className="chart-wrap">
        <LineChart
          data={chartData}
          xDataKey="date"
          aspectRatio=""
          style={{ height: '100%' }}
          margin={{ top: 28, right: 32, bottom: 40, left: 56 }}
          xDomain={[
            new Date(chartData[0].year - 1, 8, 1),
            new Date(chartData[chartData.length - 1].year, 4, 1),
          ]}
          xDomainSlotCount={chartData.length}
          revealSignature={chartData.map((d) => `${d.year}:${d.total}`).join('|')}
        >
          <Grid horizontal />
          <YAxis />
          <Line
            dataKey="total"
            fadeEdges={false}
            showMarkers
            stroke="var(--chart-line-primary)"
            strokeWidth={2.5}
          />
          <PointLabels dataKey="total" format={(v) => v.toFixed(1)} />
          <XAxis tickMode="data" />
          <ChartTooltip
            panelStyle={{
              border: '1px solid var(--line)',
              borderRadius: '12px',
              boxShadow: 'var(--shadow-pop)',
              fontFamily: 'var(--font-sans)',
              fontVariantNumeric: 'tabular-nums',
            }}
            // 합계는 점 없이 머리 값으로, 영역은 영역색 점으로(빈 color면 선 위 점은 선 색을 쓴다)
            rows={(point) => [
              { color: '', label: '합계', value: point.total.toFixed(1) },
              { color: 'var(--accent)', label: '언어이해', value: point.eon.toFixed(1) },
              { color: 'var(--accent-2)', label: '추리논증', value: point.chu.toFixed(1) },
            ]}
          />
        </LineChart>
      </div>
    </>
  );
}
