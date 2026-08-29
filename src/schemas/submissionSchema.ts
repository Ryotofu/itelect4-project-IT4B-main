import { z } from "zod";

export const submissionSchema = z
  .object({
    studentName: z
      .string()
      .min(2, "Student name must be at least 2 characters"),
    repoUrl: z
      .string()
      .url("Please enter a valid URL"),
    comments: z
      .string()
      .min(5, "Comments must be at least 5 characters"),
  })
  .refine((data) => data.repoUrl.toLowerCase().includes("github.com"), {
    message: "URL must be a valid GitHub repository link (must contain github.com)",
    path: ["repoUrl"],
  });

export type SubmissionFormData = z.infer<typeof submissionSchema>;