import React, { useState, useMemo } from 'react';
import { Student } from '../types';

interface StudentInputTableProps {
  students: Student[];
  totalMarks: number | '';
  totalMarksError: string | null;
  topPerformers: Student[];
  classAverage: number;
  targetAverage: number | '';
  marksToReachTarget: number | null;
  onAddStudent: () => void;
  onUpdateStudent: (id: string, field: keyof Omit<Student, 'id'>, value: string) => void;
  onDeleteStudent: (id: string) => void;
  onSortStudents: () => void;
  onPasteFromExcel: () => void;
  onClearAllData: () => void;
  onTotalMarksChange: (value: string) => void;
  onTargetAverageChange: (value: string) => void;
}

const StudentInputTable: React.FC<StudentInputTableProps> = ({ 
    students, 
    totalMarks,
    totalMarksError,
    topPerformers,
    classAverage,
    targetAverage,
    marksToReachTarget,
    onAddStudent, 
    onUpdateStudent, 
    onDeleteStudent, 
    onSortStudents, 
    onPasteFromExcel,
    onClearAllData,
    onTotalMarksChange,
    onTargetAverageChange
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('all');

  const uniqueSections = useMemo(() => {
    const sections = new Set(students.map(s => s.section).filter(s => s && s.trim() !== ''));
    return Array.from(sections).sort();
  }, [students]);

  const handleMarksChange = (id: string, value: string) => {
    // We call onUpdateStudent immediately to keep the input field in sync with user typing.
    // The App component will update its state, which flows back down as props.
    onUpdateStudent(id, 'marks', value);

    if (value === '') {
      // If the input is empty, clear the error. Empty is a valid state.
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
      return;
    }

    const marksValue = parseFloat(value);
    // Ensure totalMarks is a number before using it as a boundary.
    const upperBoundary = typeof totalMarks === 'number' ? totalMarks : Infinity;

    // Now, perform validation and set/clear errors.
    if (isNaN(marksValue) || marksValue < 0 || marksValue > upperBoundary) {
      // Invalid case
      const errorMessage = typeof totalMarks === 'number'
        ? `Marks must be between 0 and ${totalMarks}.`
        : 'Marks must be a non-negative number.';
      setErrors(prev => ({
        ...prev,
        [id]: errorMessage,
      }));
    } else {
      // Valid case
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[id];
        return newErrors;
      });
    }
  };

  const filteredStudents = students.filter(student => {
    const nameMatch = student.name.toLowerCase().includes(searchQuery.toLowerCase());
    const sectionMatch = selectedSection === 'all' || student.section === selectedSection;
    return nameMatch && sectionMatch;
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-700">Student Data Input</h2>
        <div className="flex items-center gap-2">
            <button 
              onClick={onAddStudent}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 flex items-center"
            >
              <PlusIcon className="w-5 h-5 mr-2"/>
              Add
            </button>
            <button
              onClick={onPasteFromExcel}
              className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 flex items-center"
            >
                <ClipboardIcon className="w-5 h-5 mr-2" />
                Paste
            </button>
            <button 
                onClick={onSortStudents}
                disabled={students.length === 0}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 flex items-center disabled:bg-gray-300 disabled:cursor-not-allowed disabled:transform-none"
            >
                <SortIcon className="w-5 h-5 mr-2" />
                Sort
            </button>
            <button
              onClick={onClearAllData}
              disabled={students.length === 0}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 flex items-center disabled:bg-gray-300 disabled:cursor-not-allowed disabled:transform-none"
            >
                <TrashIcon className="w-5 h-5 mr-2" />
                Clear All
            </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="bg-gray-50 p-3 rounded-lg border flex flex-col justify-between">
            <div>
                <label htmlFor="total-marks" className="block text-sm font-medium text-gray-700 mb-1">
                    Total Marks for Exam
                </label>
                <input
                    type="number"
                    id="total-marks"
                    value={totalMarks}
                    onChange={(e) => onTotalMarksChange(e.target.value)}
                    className={`w-full bg-white border text-gray-900 text-sm rounded-lg block p-2 ${
                        totalMarksError
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                    }`}
                    placeholder="e.g., 20"
                    min="0"
                    aria-invalid={!!totalMarksError}
                    aria-describedby={totalMarksError ? 'total-marks-error' : undefined}
                />
            </div>
            {totalMarksError && (
                <p id="total-marks-error" className="text-red-600 text-xs mt-1">
                    {totalMarksError}
                </p>
            )}
        </div>
        <div className="bg-gray-50 p-3 rounded-lg border flex flex-col justify-center items-center">
            <label className="block text-sm font-medium text-gray-700 mb-1">
                Class Average
            </label>
            <div className="text-2xl font-bold text-gray-800">
                {classAverage.toFixed(2)}
            </div>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg border flex flex-col">
            <label htmlFor="target-average" className="block text-sm font-medium text-gray-700 mb-1">
                Target Average
            </label>
            <input
                type="number"
                id="target-average"
                value={targetAverage}
                onChange={(e) => onTargetAverageChange(e.target.value)}
                className="w-full bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
                placeholder="e.g., 15"
                min="0"
            />
            <div className="mt-2 text-center text-xs flex-grow flex items-center justify-center">
                {marksToReachTarget !== null ? (
                    marksToReachTarget > 0 ? (
                        <p className="text-orange-700">
                            Add <span className="font-bold">{marksToReachTarget.toFixed(2)}</span> more marks to the class total.
                        </p>
                    ) : (
                        <p className="text-green-700 font-semibold flex items-center">
                           <CheckCircleIcon className="w-4 h-4 mr-1"/> Target Met!
                        </p>
                    )
                ) : (
                    <p className="text-gray-500">Enter a target to calculate.</p>
                )}
            </div>
        </div>
      </div>
        {topPerformers.length > 0 && (
            <div className="mb-4 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                <h3 className="text-md font-bold text-yellow-800 mb-2 flex items-center">
                    <TrophyIcon className="w-6 h-6 mr-2 text-yellow-500" />
                    Top Performers
                </h3>
                <ul className="space-y-1">
                    {topPerformers.map((student) => (
                        <li key={student.id} className="flex justify-between items-center text-sm text-gray-700 p-1 rounded hover:bg-yellow-100">
                            <span className="font-medium truncate">{student.name}</span>
                            <span className="font-bold text-yellow-900 bg-yellow-200 px-2 py-0.5 rounded-full">{student.marks}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}
        <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </div>
                <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block pl-10 p-2.5"
                placeholder="Search by name..."
                />
            </div>
            <div className="flex-shrink-0">
                <label htmlFor="section-filter" className="sr-only">Filter by Section</label>
                <select
                    id="section-filter"
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                    aria-label="Filter by section"
                >
                    <option value="all">All Sections</option>
                    {uniqueSections.map(section => (
                        <option key={section} value={section}>{section}</option>
                    ))}
                </select>
            </div>
        </div>
      <div className="overflow-auto max-h-[calc(48vh-12rem)]">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
            <tr>
              <th scope="col" className="px-4 py-3">Name</th>
              <th scope="col" className="px-4 py-3">Marks</th>
              <th scope="col" className="px-4 py-3">Section</th>
              <th scope="col" className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-4 py-2">
                  <input
                    type="text"
                    value={student.name}
                    onChange={(e) => onUpdateStudent(student.id, 'name', e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
                    placeholder="Student Name"
                  />
                </td>
                <td className="px-4 py-2">
                  <div>
                    <input
                      type="number"
                      value={student.marks}
                      onChange={(e) => handleMarksChange(student.id, e.target.value)}
                      className={`w-24 bg-gray-50 border text-gray-900 text-sm rounded-lg block p-2 ${
                        errors[student.id] 
                        ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                        : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                      }`}
                      placeholder="Marks"
                      aria-invalid={!!errors[student.id]}
                      aria-describedby={errors[student.id] ? `marks-error-${student.id}` : undefined}
                    />
                    {errors[student.id] && (
                        <p id={`marks-error-${student.id}`} className="text-red-600 text-xs mt-1 w-32">
                            {errors[student.id]}
                        </p>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <input
                    type="text"
                    value={student.section}
                    onChange={(e) => onUpdateStudent(student.id, 'section', e.target.value)}
                    className="w-16 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2"
                    placeholder="Sec"
                  />
                </td>
                <td className="px-4 py-2 text-center">
                  <button onClick={() => onDeleteStudent(student.id)} className="text-red-500 hover:text-red-700">
                    <TrashIcon className="w-5 h-5"/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

const TrophyIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9a9.75 9.75 0 0 1 9 0Zm0 0c0 .531-.224 1.012-.584 1.353l-4.14 3.312a1.125 1.125 0 0 1-1.542 0l-4.14-3.312A1.875 1.875 0 0 1 4.5 18.75v-2.25a2.25 2.25 0 0 1 2.25-2.25h3.813a2.25 2.25 0 0 1 2.12 1.399l.83 1.498m-9.413-4.249a2.25 2.25 0 0 0-2.12-1.399H6.75a2.25 2.25 0 0 0-2.25 2.25v2.25c0 .531.224 1.012.584 1.353l4.14 3.312a1.125 1.125 0 0 0 1.542 0l4.14-3.312a1.875 1.875 0 0 0 .584-1.353v-2.25a2.25 2.25 0 0 0-2.25-2.25h-3.813a2.25 2.25 0 0 0-2.12-1.399Z" />
    </svg>
);

const ClipboardIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a2.25 2.25 0 0 1-2.25 2.25h-1.5a2.25 2.25 0 0 1-2.25-2.25v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
    </svg>
);

const SortIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
    </svg>
);

const PlusIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const TrashIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.067-2.09 1.02-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
);

const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
);


export default StudentInputTable;