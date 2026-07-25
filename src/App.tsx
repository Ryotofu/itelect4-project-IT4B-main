import { useState, useEffect, useRef } from "react";
import type { User, Course, Submission } from "./types/index";
import UserCard from "./components/UserCard";
import CourseCard from "./components/CourseCard";
import SubmissionBadge from "./components/SubmissionBadge";
import useToggle from "./hooks/useToggle";
import usePrevious from "./hooks/usePrevious";

// Mock Data Definitions
const student: User = {
  id: 1,
  name: "Juan dela Cruz",
  email: "juan@example.com",
  role: "student",
  isActive: true,
};

const courseMock: Course = {
  code: "ITELECT4",
  title: "IT Elective 4",
  units: 3,
  semester: "1st Semester 2026-2027",
};

const submissionMock: Submission = {
  id: 1,
  studentId: 1,
  courseCode: "ITELECT4",
  repoUrl: "github.com/Ryotofu/itelect4-project-IT4B-main",
  submittedAt: new Date(),
  score: 95,
};

function App() {
  // 1. Typed State with useState<T>
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // 2. Typed DOM Reference with useRef
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 3. Custom Hooks Usage
  const [showDetails, toggleDetails] = useToggle(false);
  const previousSearch = usePrevious(searchTerm);

  // 4. Loading Mock Data with useEffect
  useEffect(() => {
    const timer = setTimeout(() => {
      setCourses([courseMock]);
      setIsLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // 5. Typed DOM Event Handler
  const handleSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setSearchTerm(e.target.value);
  };

  // Focus utility function using the input ref
  const focusSearchInput = (): void => {
    searchInputRef.current?.focus();
  };

  // Derived filtered data
  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div style={{ padding: "20px" }}>
        <p>Loading courses...</p>
      </div>
    );
  }

  return (
    <div className="app" style={{ padding: "20px" }}>
      <h2>ITELECT4 Dashboard - GT2 Part 2</h2>

      <div style={{ marginBottom: "15px" }}>
        <input
          ref={searchInputRef}
          type="text"
          value={searchTerm}
          placeholder="Search courses..."
          onChange={handleSearchChange}
          style={{ padding: "8px", width: "250px", marginRight: "10px" }}
        />
        <button onClick={focusSearchInput} style={{ padding: "8px" }}>
          Focus Search
        </button>
      </div>

      {previousSearch !== undefined && previousSearch !== searchTerm && (
        <p style={{ fontSize: "12px", color: "#666" }}>
          Previous search: "{previousSearch}"
        </p>
      )}

      <UserCard user={student} onSelect={setSelectedUser} />

      {selectedUser && (
        <p style={{ margin: "10px", color: "#007acc", fontWeight: "bold" }}>
          Selected Profile: {selectedUser.name} ({selectedUser.email})
        </p>
      )}

      <div style={{ margin: "15px 10px" }}>
        <button onClick={toggleDetails} style={{ padding: "6px 12px" }}>
          {showDetails ? "Hide Details" : "Show Details"}
        </button>
      </div>

      {showDetails && (
        <SubmissionBadge submission={submissionMock}>
          <p style={{ color: "#4caf50", fontWeight: "bold" }}>
            ✓ Upload Completed Successfully (On Time)
          </p>
        </SubmissionBadge>
      )}

      <h3>Available Courses</h3>
      {filteredCourses.map((c) => (
        <CourseCard key={c.code} course={c} />
      ))}
    </div>
  );
}

export default App;