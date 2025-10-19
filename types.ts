export interface User {
  id: string;
  email: string;
}

export interface WorkExperience {
  id: string;
  jobTitle: string;
  company: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

export interface ResumeData {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: string;
}

export interface GeneratedResume {
    summary: string;
    experience: {
        jobTitle: string;
        company: string;
        dates: string;
        bulletPoints: string[];
    }[];
    education: {
        degree: string;
        university: string;
        dates: string;
    }[];
    skills: string[];
}
