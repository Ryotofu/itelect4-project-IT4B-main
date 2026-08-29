import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User, Course, ApiSubmission } from "../types/index";
import UserCard from "../components/UserCard";
import CourseCard from "../components/CourseCard";
import SubmissionBadge from "../components/SubmissionBadge";
import useToggle from "../hooks/useToggle";
import usePrevious from "../hooks/usePrevious";
import { useUiStore } from "../store/uiStore";
import { fetchCourses, fetchSubmissions, createSubmission } from "../api/client";

// Shadcn UI Imports for Requirement #11
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

const student: User = {
  id: 1,
  name: "Juan dela Cruz",
  email: "juan@example.com",
  role: "student",
  isActive: true,
};

export function Dashboard() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [repoUrl, setRepoUrl] = useState<string>("");
  const [showDetails, toggleDetails] = useToggle(false);

  const searchTerm = useUiStore((state) => state.searchTerm);
  const setSearchTerm = useUiStore((state) => state.setSearchTerm);
  const previousSearch = usePrevious(searchTerm);

  const queryClient = useQueryClient();

  const { data: courses = [], isPending: isLoadingCourses, isError: isCoursesError } = useQuery<Course[]>({
    queryKey: ["courses"],
    queryFn: fetchCourses,
  });

  const { data: submissions = [], isPending: isLoadingSubmissions } = useQuery<ApiSubmission[]>({
    queryKey: ["submissions"],
    queryFn: fetchSubmissions,
  });

  const addSubmissionMutation = useMutation({
    mutationFn: createSubmission,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
      setRepoUrl("");
    },
  });

  const handleAddSubmission = () => {
    if (!repoUrl) return;
    addSubmissionMutation.mutate({
      studentId: 1,
      courseCode: "ITELECT4",
      repoUrl,
      submittedAt: new Date().toISOString(),
    });
  };

  const filteredCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoadingCourses || isLoadingSubmissions) {
    return <div className="animate-pulse p-6 font-medium text-gray-500">Loading dashboard...</div>;
  }

  if (isCoursesError) {
    return (
      <div className="m-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
        Could not load courses. Please check if `json-server` is running on port 3001.
      </div>
    );
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          ITELECT4 Dashboard
        </h2>
      </header>

      {/* Shadcn Input & Label on Search */}
      <div className="mb-4 max-w-sm">
        <Label htmlFor="search-courses" className="mb-1 block text-sm font-medium">
          Search Courses
        </Label>
        <Input
          id="search-courses"
          type="text"
          value={searchTerm}
          placeholder="Search courses..."
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {previousSearch !== undefined && previousSearch !== searchTerm && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Previous search: "{previousSearch}"
          </p>
        )}
      </div>

      {selectedUser && (
        <p className="mb-4 rounded bg-blue-50 p-2 text-sm font-bold text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          Selected Profile: {selectedUser.name} ({selectedUser.email})
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <UserCard user={student} onSelect={setSelectedUser} />
        {filteredCourses.map((c) => (
          <CourseCard key={c.code} course={c} />
        ))}
      </div>

      {/* Shadcn Input, Label, and Button on Add Submission */}
      <div className="mt-8 rounded-lg border p-4 dark:border-gray-700">
        <h3 className="mb-2 font-bold text-gray-900 dark:text-white">Add Submission</h3>
        <div className="flex gap-2 items-end">
          <div className="w-full max-w-md">
            <Label htmlFor="quick-repo" className="mb-1 block text-xs">Repository Link</Label>
            <Input
              id="quick-repo"
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="github.com/user/repo"
            />
          </div>
          <Button
            onClick={handleAddSubmission}
            disabled={addSubmissionMutation.isPending || !repoUrl}
          >
            {addSubmissionMutation.isPending ? "Adding..." : "Add"}
          </Button>
        </div>
      </div>

      {/* Shadcn Button for Toggle */}
      <div className="my-6">
        <Button onClick={toggleDetails} variant="outline">
          {showDetails ? "Hide Submissions" : "Show Submissions"}
        </Button>
      </div>

      {showDetails && (
        <div className="flex flex-col gap-3">
          {submissions.map((sub) => (
            <SubmissionBadge key={sub.id} submission={sub} />
          ))}
        </div>
      )}
    </div>
  );
}