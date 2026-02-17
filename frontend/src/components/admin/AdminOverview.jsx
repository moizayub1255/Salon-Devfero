import React from "react";
import StatCard from "./StatCard";
import SummaryCard from "./SummaryCards";
import LineChart from "./LineChart";
import DaySchedule from "./DaySchedule";
import UpcomingList from "./UpcomingList";

const AdminOverview = ({
  stats = [],
  summaries = [],
  bookings = [],
  chartBookings = [],
  ...rest
}) => {
  return (
    <div className="space-y-6">
      {/* Stat cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {(stats.length ? stats : [{}, {}, {}, {}]).map((s, i) => (
          <StatCard
            key={i}
            title={s.title || "Metric"}
            value={s.value || "0"}
            change={s.change}
            previousValue={s.previousValue}
          />
        ))}
      </div>

      {/* Gap between stat cards and summary section */}
      <div className="pt-4"></div>

      {/* Summary + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <SummaryCard
            title={summaries[0]?.title || "Summary"}
            items={summaries[0]?.items || []}
            icon={summaries[0]?.icon}
          />
        </div>
        <div className="lg:col-span-2">
          <LineChart
            bookings={chartBookings.length ? chartBookings : bookings}
          />
        </div>
      </div>

      {/* Day schedule + Upcoming list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <DaySchedule bookings={bookings} />
        </div>
        <div className="lg:col-span-2">
          <UpcomingList bookings={bookings} />
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
