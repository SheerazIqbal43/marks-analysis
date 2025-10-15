import React from 'react';
import { Student, MarkCategory } from '../types';

interface CategoryViewProps {
  categorizedStudents: { [key:string]: Student[] };
  markCategories: MarkCategory[];
}

const CategoryView: React.FC<CategoryViewProps> = ({ categorizedStudents, markCategories }) => {
  const gridColsClass = `lg:grid-cols-${markCategories.length > 4 ? '5' : '4'}`;
  
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-700 mb-4">Output 1: Student Categories</h2>
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridColsClass} gap-4`}>
        {markCategories.map(category => {
          const studentsInCategory = categorizedStudents[category.id] || [];
          return (
            <div key={category.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="font-bold text-gray-600 border-b pb-2 mb-2">{category.label}</h3>
              <div className="text-center bg-blue-100 text-blue-800 font-bold rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-xl">
                  {studentsInCategory.length}
              </div>
              <ul className="text-sm space-y-1 overflow-y-auto max-h-48">
                {studentsInCategory.map(student => (
                  <li key={student.id} className="text-gray-800 truncate p-1 rounded hover:bg-gray-200">
                    {student.name}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryView;