import { useState } from 'react';
import type { PropertyListing } from '../data/properties';
import { calculateMortgageAndSolarSavings, formatCurrency } from '../utils/realestate';
import { ScrollReveal } from './ScrollReveal';

interface MortgageCalculatorProps {
  listings: PropertyListing[];
  onBookProperty: (propertyId: string) => void;
}

function sliderFillStyle(value: number, min: number, max: number) {
  const pct = ((value - min) / (max - min)) * 100;
  return {
    background: `linear-gradient(to right, #d8ee8e 0%, #d8ee8e ${pct}%, rgba(255,255,255,0.14) ${pct}%, rgba(255,255,255,0.14) 100%)`,
  };
}

export function MortgageCalculator({ listings, onBookProperty }: MortgageCalculatorProps) {
  const [selectedId, setSelectedId] = useState(listings[0].id);
  const selectedProperty = listings.find((p) => p.id === selectedId) ?? listings[0];

  const [downPct, setDownPct] = useState(20);
  const [ratePct, setRatePct] = useState(6.15);
  const [utilityRate, setUtilityRate] = useState(0.38);

  const estimate = calculateMortgageAndSolarSavings({
    homePrice: selectedProperty.price,
    downPaymentPct: downPct,
    interestRatePct: ratePct,
    solarKw: selectedProperty.solarKw,
    utilityRatePerKwh: utilityRate,
  });

  const solarSharePct =
    estimate.grossMonthlyCost > 0
      ? Math.min(40, Math.max(4, Math.round((estimate.monthlySolarSavings / estimate.grossMonthlyCost) * 100)))
      : 0;

  return (
    <section id="calculator" className="bg-[#0f1723] text-white py-14 sm:py-20 lg:py-28">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <ScrollReveal>
          <div className="max-w-2xl mb-9 sm:mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#d8ee8e] mb-2.5">
              Ownership Economics
            </p>
            <h2 className="text-[28px] sm:text-4xl lg:text-[42px] font-medium tracking-[-0.028em] leading-[1.1] text-white mb-4 text-balance">
              Compare mortgage carrying cost with guaranteed $0 electricity
            </h2>
            <p className="text-[15.5px] leading-relaxed text-slate-300">
              Select any Lumen Roof residence to model principal, interest, taxes, and the monthly energy credit locked in by our 7-year Smart Controller contract.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Controls */}
          <ScrollReveal delayMs={60} className="lg:col-span-6 flex">
            <div className="bg-[#172131] border border-white/10 rounded-2xl p-5 sm:p-8 space-y-6 sm:space-y-7 w-full">
              <div>
                <label htmlFor="calc-property" className="block text-sm font-medium text-slate-200 mb-2">
                  Select Residence
                </label>
                <select
                  id="calc-property"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full h-12 sm:h-11 px-3.5 text-base sm:text-sm bg-[#0f1723] border border-white/15 rounded-lg text-white transition-colors focus:outline-none focus:border-[#d8ee8e] cursor-pointer"
                >
                  {listings.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} — {formatCurrency(item.price)} ({item.solarKw} kW)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[14.5px] sm:text-sm mb-2.5">
                  <label htmlFor="calc-down" className="font-medium text-slate-200">
                    Down Payment
                  </label>
                  <span className="font-mono tabular-nums text-[#d8ee8e]">
                    {downPct}% ({formatCurrency(Math.round((selectedProperty.price * downPct) / 100))})
                  </span>
                </div>
                <div className="py-2">
                  <input
                    id="calc-down"
                    type="range"
                    min={10}
                    max={50}
                    step={5}
                    value={downPct}
                    onChange={(e) => setDownPct(Number(e.target.value))}
                    style={sliderFillStyle(downPct, 10, 50)}
                    className="lumen-range"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[14.5px] sm:text-sm mb-2.5">
                  <label htmlFor="calc-rate" className="font-medium text-slate-200">
                    30-Year Fixed Rate
                  </label>
                  <span className="font-mono tabular-nums text-[#d8ee8e]">{ratePct.toFixed(2)}%</span>
                </div>
                <div className="py-2">
                  <input
                    id="calc-rate"
                    type="range"
                    min={4.5}
                    max={8.0}
                    step={0.05}
                    value={ratePct}
                    onChange={(e) => setRatePct(Number(e.target.value))}
                    style={sliderFillStyle(ratePct, 4.5, 8.0)}
                    className="lumen-range"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[14.5px] sm:text-sm mb-2.5">
                  <label htmlFor="calc-utility" className="font-medium text-slate-200">
                    Regional Utility Rate Baseline
                  </label>
                  <span className="font-mono tabular-nums text-[#d8ee8e]">${utilityRate.toFixed(2)} / kWh</span>
                </div>
                <div className="py-2">
                  <input
                    id="calc-utility"
                    type="range"
                    min={0.18}
                    max={0.55}
                    step={0.01}
                    value={utilityRate}
                    onChange={(e) => setUtilityRate(Number(e.target.value))}
                    style={sliderFillStyle(utilityRate, 0.18, 0.55)}
                    className="lumen-range"
                  />
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Live Ledger Output */}
          <ScrollReveal delayMs={140} className="lg:col-span-6 flex">
            <div className="bg-[#172131] border border-white/10 rounded-2xl p-5 sm:p-8 flex flex-col justify-between gap-6 w-full">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-6 border-b border-white/10">
                  <div>
                    <div className="text-xs font-medium text-slate-400 mb-1">
                      Net Effective Monthly Cost
                    </div>
                    <div
                      data-testid="net-monthly-cost"
                      className="font-mono tabular-nums text-4xl sm:text-5xl font-medium text-white"
                    >
                      {formatCurrency(estimate.netMonthlyCost)}
                      <span className="text-base font-sans font-normal text-slate-400"> / mo</span>
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-xs text-slate-400 mb-1">7-Yr Utility Guarantee</div>
                    <div className="font-mono tabular-nums text-xl font-medium text-[#d8ee8e]">
                      {formatCurrency(estimate.sevenYearGuaranteedSavings)}
                    </div>
                  </div>
                </div>

                {/* Proportional Offset Bar */}
                <div className="pt-5 pb-1">
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden flex">
                    <div
                      className="h-full bg-white/75 transition-all duration-300"
                      style={{ width: `${100 - solarSharePct}%` }}
                    />
                    <div
                      className="h-full bg-[#d8ee8e] transition-all duration-300"
                      style={{ width: `${solarSharePct}%` }}
                    />
                  </div>
                </div>

                <dl className="py-4 space-y-3.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-300">Loan Amount</dt>
                    <dd className="font-mono tabular-nums text-white">{formatCurrency(estimate.loanAmount)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-300">Principal & Interest (30-yr)</dt>
                    <dd className="font-mono tabular-nums text-white">
                      {formatCurrency(estimate.monthlyPrincipalAndInterest)} / mo
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-300">Estimated Property Tax & Insurance</dt>
                    <dd className="font-mono tabular-nums text-white">
                      {formatCurrency(estimate.monthlyTaxAndInsurance)} / mo
                    </dd>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/10">
                    <dt className="text-[#d8ee8e]">Monthly Solar Offset ({selectedProperty.solarKw} kW)</dt>
                    <dd className="font-mono tabular-nums text-[#d8ee8e]">
                      −{formatCurrency(estimate.monthlySolarSavings)} / mo
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10">
                <p className="text-[13px] sm:text-xs leading-relaxed text-slate-400">
                  Includes written $0 utility bill protection for 84 consecutive billing cycles.
                </p>
                <button
                  type="button"
                  onClick={() => onBookProperty(selectedProperty.id)}
                  className="w-full sm:w-auto min-h-[46px] px-5 py-3 text-sm font-medium bg-[#d8ee8e] text-[#141b24] rounded-lg hover:bg-[#e5f5a8] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
                >
                  Tour This Residence
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
