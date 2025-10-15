import React, { useMemo, useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Student, CategorySummary, MarkCategory } from '../types';

interface SummaryViewProps {
  categorizedStudents: { [key: string]: Student[] };
  totalStudents: number;
  markCategories: MarkCategory[];
}

const COLORS = ['#06b6d4', '#10b981', '#f97316', '#ef4444', '#8b5cf6'];

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-2 border border-gray-200 rounded shadow-sm">
          <p className="font-bold text-gray-700">{`${payload[0].name}`}</p>
          <p className="text-sm text-gray-600">{`Count: ${payload[0].value}`}</p>
          <p className="text-sm text-gray-600">{`Percentage: ${payload[0].payload.percentage.toFixed(1)}%`}</p>
        </div>
      );
    }
  
    return null;
  };

const SummaryView: React.FC<SummaryViewProps> = ({ categorizedStudents, totalStudents, markCategories }) => {
  const [activeCategories, setActiveCategories] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Initialize or reset active categories when markCategories prop changes
    setActiveCategories(new Set(markCategories.map(c => c.id)));
  }, [markCategories]);
    
  const summaryData: CategorySummary[] = useMemo(() => {
    // Fix: Explicitly type accumulator and value in reduce to fix type inference issues.
    const validStudentsCount = Object.values(categorizedStudents).reduce((acc: number, val: Student[]) => acc + val.length, 0);

    return markCategories.map((category, index) => {
      const count = categorizedStudents[category.id]?.length || 0;
      return {
        id: category.id,
        label: category.label,
        count: count,
        percentage: validStudentsCount > 0 ? (count / validStudentsCount) * 100 : 0,
        color: COLORS[index % COLORS.length]
      };
    });
  }, [categorizedStudents, markCategories]);

  const filteredSummaryData = useMemo(() => 
    summaryData.filter(item => activeCategories.has(item.id)),
    [summaryData, activeCategories]
  );

  const handleLegendClick = (data: any) => {
    const clickedId = data.payload.id;
    // FIX: Explicitly type `prev` to help TypeScript infer the type of `newActive` correctly.
    // This prevents `prev` from being inferred as `unknown`, which would make `newActive.size` also `unknown`.
    setActiveCategories((prev: Set<string>) => {
      const newActive = new Set(prev);
      if (newActive.has(clickedId)) {
        // Prevent removing the last visible item
        if (newActive.size > 1) {
          newActive.delete(clickedId);
        }
      } else {
        newActive.add(clickedId);
      }
      return newActive;
    });
  };

  const renderLegendText = (value: string, entry: any) => {
    const id = entry.payload.id;
    const isActive = activeCategories.has(id);
    return (
        <span style={{ 
            color: isActive ? '#374151' : '#9ca3af', 
            cursor: 'pointer',
            textDecoration: isActive ? 'none' : 'line-through' 
        }}>
            {value}
        </span>
    );
  };

  const categorizedStudentCount = summaryData.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-700 mb-4">Output 2: Performance Summary</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div>
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3 text-right">Count</th>
                <th scope="col" className="px-4 py-3 text-right">%</th>
              </tr>
            </thead>
            <tbody>
              {summaryData.map(item => (
                <tr key={item.id} className="border-b">
                  <td className="px-4 py-2 font-medium text-gray-900 flex items-center">
                    <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></span>
                    {item.label}
                  </td>
                  <td className="px-4 py-2 text-right">{item.count}</td>
                  <td className="px-4 py-2 text-right">{item.percentage.toFixed(1)}%</td>
                </tr>
              ))}
              <tr className="font-bold bg-gray-50">
                <td className="px-4 py-2">Total Categorized</td>
                <td className="px-4 py-2 text-right">{categorizedStudentCount}</td>
                <td className="px-4 py-2 text-right">100.0%</td>
              </tr>
            </tbody>
          </table>
            <div className="mt-4 text-sm text-gray-500 text-center">
                Total Students Input: <span className="font-bold">{totalStudents}</span>. 
                ({totalStudents - categorizedStudentCount} students not in any category)
            </div>
        </div>
        <div className="h-64 w-full">
            <ResponsiveContainer>
            <PieChart>
              <Pie
                data={filteredSummaryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
                nameKey="label"
              >
                {filteredSummaryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend onClick={handleLegendClick} formatter={renderLegendText} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default SummaryView;