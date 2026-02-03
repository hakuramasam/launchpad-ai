import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const mockData = [
  { name: "Mon", base: 4, solana: 2 },
  { name: "Tue", base: 3, solana: 4 },
  { name: "Wed", base: 6, solana: 3 },
  { name: "Thu", base: 8, solana: 5 },
  { name: "Fri", base: 5, solana: 7 },
  { name: "Sat", base: 9, solana: 6 },
  { name: "Sun", base: 7, solana: 8 },
];

export function PerformanceChart() {
  return (
    <div className="glow-card p-5">
      <h3 className="text-lg font-semibold mb-4">Performance Overview</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={mockData}>
            <defs>
              <linearGradient id="colorBase" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(185, 100%, 50%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(185, 100%, 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorSolana" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(280, 100%, 60%)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(280, 100%, 60%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
            <XAxis 
              dataKey="name" 
              stroke="hsl(215, 20%, 55%)" 
              fontSize={12}
              tickLine={false}
            />
            <YAxis 
              stroke="hsl(215, 20%, 55%)" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(222, 47%, 10%)",
                border: "1px solid hsl(222, 30%, 18%)",
                borderRadius: "8px",
                color: "hsl(210, 40%, 98%)",
              }}
            />
            <Area
              type="monotone"
              dataKey="base"
              stroke="hsl(185, 100%, 50%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorBase)"
              name="Base"
            />
            <Area
              type="monotone"
              dataKey="solana"
              stroke="hsl(280, 100%, 60%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSolana)"
              name="Solana"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-primary" />
          <span className="text-sm text-muted-foreground">Base Chain</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-chart-4" />
          <span className="text-sm text-muted-foreground">Solana</span>
        </div>
      </div>
    </div>
  );
}
