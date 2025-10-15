import React, { useState, useMemo, useEffect } from 'react';
import StudentInputTable from './components/StudentInputTable';
import CategoryView from './components/CategoryView';
import SummaryView from './components/SummaryView';
import PasteModal from './components/PasteModal';
import ConfirmationModal from './components/ConfirmationModal';
import { Student, MarkCategory } from './types';
import { getMarkCategories } from './constants';

const INITIAL_STUDENTS: Student[] = [
    { id: '1', name: 'Olivia Smith', marks: 17.5, section: 'A' },
    { id: '2', name: 'Liam Johnson', marks: 19, section: 'A' },
];

const loadState = <T,>(key: string, defaultValue: T): T => {
    try {
        const serializedState = localStorage.getItem(key);
        if (serializedState === null) {
            return defaultValue;
        }
        return JSON.parse(serializedState);
    } catch (error) {
        console.warn("Error loading state from localStorage:", error);
        return defaultValue;
    }
};


function App() {
  const [students, setStudents] = useState<Student[]>(() => loadState('marks-master-students', INITIAL_STUDENTS));
  const [totalMarks, setTotalMarks] = useState<number | ''>(() => loadState('marks-master-totalMarks', 20));
  const [targetAverage, setTargetAverage] = useState<number | ''>('');
  
  const [isPasteModalOpen, setIsPasteModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [totalMarksError, setTotalMarksError] = useState<string | null>(null);

  useEffect(() => {
    try {
        localStorage.setItem('marks-master-students', JSON.stringify(students));
    } catch (error) {
        console.error("Error saving students to localStorage:", error);
    }
  }, [students]);

  useEffect(() => {
    try {
        localStorage.setItem('marks-master-totalMarks', JSON.stringify(totalMarks));
    } catch (error) {
        console.error("Error saving totalMarks to localStorage:", error);
    }
  }, [totalMarks]);

  const markCategories: MarkCategory[] = useMemo(() => getMarkCategories(totalMarks), [totalMarks]);

  // FIX: The sorting logic for top performers was causing a type error.
  // It has been refactored to be more robust and prevent arithmetic operations on non-numeric types.
  const topPerformers = useMemo(() => {
    const studentsWithMarks = students.filter(
      (student): student is Student & { marks: number } => typeof student.marks === 'number'
    );
    if (studentsWithMarks.length === 0) return [];

    // Add robust sorting to handle cases where TypeScript cannot infer `marks` as a number.
    const sortedStudents = [...studentsWithMarks].sort((a, b) => {
        const marksA = typeof a.marks === 'number' ? a.marks : -Infinity;
        const marksB = typeof b.marks === 'number' ? b.marks : -Infinity;
        return marksB - marksA;
    });
    
    const top4Marks = [...new Set(sortedStudents.map(s => s.marks))].slice(0, 4);
    if (top4Marks.length === 0) return [];
    
    return sortedStudents.filter(student => top4Marks.includes(student.marks));
  }, [students]);

  const classAverage = useMemo(() => {
    const studentsWithMarks = students.filter(
        (student): student is Student & { marks: number } => typeof student.marks === 'number'
    );
    if (studentsWithMarks.length === 0) {
        return 0;
    }
    const totalMarksSum = studentsWithMarks.reduce((sum, student) => sum + student.marks, 0);
    return totalMarksSum / studentsWithMarks.length;
  }, [students]);

  const marksToReachTarget = useMemo(() => {
    const studentsWithMarks = students.filter(
        (student): student is Student & { marks: number } => typeof student.marks === 'number'
    );
    const numberOfStudents = studentsWithMarks.length;

    if (numberOfStudents === 0 || targetAverage === '' || typeof targetAverage !== 'number' || targetAverage < 0) {
        return null;
    }
    
    const currentTotalMarks = classAverage * numberOfStudents;
    const targetTotalMarks = targetAverage * numberOfStudents;
    const marksNeeded = targetTotalMarks - currentTotalMarks;

    return marksNeeded;
  }, [students, classAverage, targetAverage]);

  const categorizedStudents = useMemo(() => {
    const categories: { [key: string]: Student[] } = {};
    markCategories.forEach(cat => {
      categories[cat.id] = [];
    });

    students.forEach(student => {
      const marks = student.marks;
      if (typeof marks === 'number') {
        const category = markCategories.find(cat => cat.test(marks));
        if (category) {
          categories[category.id].push(student);
        }
      }
    });
    return categories;
  }, [students, markCategories]);

  const addStudent = () => {
    const newStudent: Student = {
      id: new Date().getTime().toString(),
      name: '',
      marks: '',
      section: ''
    };
    setStudents([...students, newStudent]);
  };

  const updateStudent = (id: string, field: keyof Omit<Student, 'id'>, value: string) => {
    setStudents(students.map(s => {
      if (s.id === id) {
        if (field === 'marks') {
            const marksValue = value === '' ? '' : parseFloat(value);
            return { ...s, [field]: isNaN(marksValue as number) ? s.marks : marksValue };
        }
        return { ...s, [field]: value };
      }
      return s;
    }));
  };

  const deleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  const sortStudents = () => {
    const sortedStudents = [...students].sort((a, b) => {
      const marksA = typeof a.marks === 'number' ? a.marks : -Infinity;
      const marksB = typeof b.marks === 'number' ? b.marks : -Infinity;
      return marksB - marksA;
    });
    setStudents(sortedStudents);
  };

  const addStudentsFromPaste = (pastedText: string) => {
    if (!pastedText.trim()) {
      setIsPasteModalOpen(false);
      return;
    }

    const rows = pastedText.trim().split('\n');
    const newStudents: Student[] = rows
      .map((row, index) => {
        const columns = row.split('\t');
        if (columns.length === 0 || (columns.length === 1 && columns[0].trim() === '')) {
            return null;
        }
        
        const name = columns[0] || '';
        const marksString = columns[1] || '';
        const section = columns[2] || '';

        const marks = marksString.trim() === '' ? '' : parseFloat(marksString);
        
        return {
            id: `${new Date().getTime()}-${index}`,
            name: name.trim(),
            marks: isNaN(marks as number) ? '' : marks,
            section: section.trim(),
        };
      })
      .filter((student): student is Student => student !== null);

      if (newStudents.length > 0) {
        setStudents(prevStudents => [...prevStudents, ...newStudents]);
      }
      setIsPasteModalOpen(false);
  };

    const handleTotalMarksChange = (value: string) => {
        if (value === '') {
            setTotalMarks('');
            setTotalMarksError(null);
            return;
        }
        const newTotal = parseFloat(value);
        if (!isNaN(newTotal) && newTotal >= 0) {
            setTotalMarks(newTotal);
            setTotalMarksError(null);
        } else {
            setTotalMarksError("Total marks must be a non-negative number.");
        }
    };

    const handleTargetAverageChange = (value: string) => {
        if (value === '') {
            setTargetAverage('');
            return;
        }
        const newTarget = parseFloat(value);
        if (!isNaN(newTarget) && newTarget >= 0) {
            setTargetAverage(newTarget);
        }
    };

    const handleClearAllData = () => {
        setStudents(INITIAL_STUDENTS);
        setTotalMarks(20);
        setTotalMarksError(null);
        setTargetAverage('');
        setIsConfirmModalOpen(false);
    };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 font-sans">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">Marks Master</h1>
        <p className="text-lg text-gray-600 mt-2">Master Your Grade's Data Dynamically</p>
        <p className="text-md text-gray-500 mt-1">Created By: Sheeraz Iqbal</p>
      </header>
      <main className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
            <StudentInputTable 
                students={students}
                totalMarks={totalMarks}
                totalMarksError={totalMarksError}
                topPerformers={topPerformers}
                classAverage={classAverage}
                targetAverage={targetAverage}
                marksToReachTarget={marksToReachTarget}
                onAddStudent={addStudent}
                onUpdateStudent={updateStudent}
                onDeleteStudent={deleteStudent}
                onSortStudents={sortStudents}
                onPasteFromExcel={() => setIsPasteModalOpen(true)}
                onClearAllData={() => setIsConfirmModalOpen(true)}
                onTotalMarksChange={handleTotalMarksChange}
                onTargetAverageChange={handleTargetAverageChange}
            />
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 gap-8">
            <CategoryView 
                categorizedStudents={categorizedStudents} 
                markCategories={markCategories}
            />
            <SummaryView 
                categorizedStudents={categorizedStudents} 
                totalStudents={students.length}
                markCategories={markCategories}
            />
        </div>
      </main>
      <PasteModal 
        isOpen={isPasteModalOpen}
        onClose={() => setIsPasteModalOpen(false)}
        onImport={addStudentsFromPaste}
      />
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleClearAllData}
        title="Confirm Clear Data"
        message="Are you sure you want to clear all student data? This action cannot be undone."
      />
    </div>
  );
}

export default App;