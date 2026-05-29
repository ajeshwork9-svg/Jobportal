export interface ApplicationPayload {
    success: boolean;
    application: Application;
    interview: Interview;
}

export interface Application {
    id: string;
    resumeUrl: string;
    status: "PENDING" | "ACCEPTED" | "REJECTED" | string;
    createdAt: string; // ISO date string
    userId: string;
    jobId: string;
    employerId: string;
    availableDate: string | null;
    expectedSalary: number | null;
    experience: number | null;
    jobTitle: string | null;
    noticePeriod: string | null;
    interview?: Interview | null;
}

export interface Interview {
    id?: string;
    date: string; // ISO date string
    time: string;
    status?: string;
    link?: string;
}