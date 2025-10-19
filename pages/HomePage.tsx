import React, { useState } from 'react';
import { generateResume, humanizeText } from '../services/geminiService';
import Header from '../components/Header';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Textarea, Spinner } from '../components/ui';
import type { User, ResumeData, WorkExperience, Education, GeneratedResume } from '../types';

const initialWorkExperience: WorkExperience = { id: crypto.randomUUID(), jobTitle: '', company: '', startDate: '', endDate: '', description: '' };
const initialEducation: Education = { id: crypto.randomUUID(), institution: '', degree: '', startDate: '', endDate: '' };

const initialFormData: ResumeData = {
    name: '', email: '', phone: '', linkedin: '', summary: '',
    workExperience: [initialWorkExperience],
    education: [initialEducation],
    skills: '',
};

interface HomePageProps {
  user: User;
  onLogout: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ user, onLogout }) => {
    const [formData, setFormData] = useState<ResumeData>(initialFormData);
    const [generatedResume, setGeneratedResume] = useState<GeneratedResume | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [humanizingSection, setHumanizingSection] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleWorkExperienceChange = (id: string, e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            workExperience: prev.workExperience.map(exp => 
                exp.id === id ? { ...exp, [name]: value } : exp
            )
        }));
    };
    
    const addWorkExperience = () => {
        setFormData(prev => ({
            ...prev,
            workExperience: [...prev.workExperience, { ...initialWorkExperience, id: crypto.randomUUID() }]
        }));
    };

    const removeWorkExperience = (id: string) => {
        setFormData(prev => ({
            ...prev,
            workExperience: prev.workExperience.filter(exp => exp.id !== id)
        }));
    };
    
    const handleEducationChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            education: prev.education.map(edu => 
                edu.id === id ? { ...edu, [name]: value } : edu
            )
        }));
    };

    const addEducation = () => {
        setFormData(prev => ({
            ...prev,
            education: [...prev.education, { ...initialEducation, id: crypto.randomUUID() }]
        }));
    };
    
    const removeEducation = (id: string) => {
        setFormData(prev => ({
            ...prev,
            education: prev.education.filter(edu => edu.id !== id)
        }));
    };

    const handleGenerateResume = async () => {
        setIsLoading(true);
        setError(null);
        setGeneratedResume(null);
        try {
            const result = await generateResume(formData);
            setGeneratedResume(result);
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleHumanizeSummary = async () => {
        if (!generatedResume?.summary) return;
        setHumanizingSection('summary');
        try {
            const humanizedText = await humanizeText(generatedResume.summary);
            setGeneratedResume(prev => prev ? { ...prev, summary: humanizedText } : null);
        } catch (err) {
            console.error("Failed to humanize summary", err);
            setError("Failed to humanize summary.");
        } finally {
            setHumanizingSection(null);
        }
    };

  return (
    <div className="min-h-screen bg-background">
      <Header user={user} onLogout={onLogout} />
      <main className="container mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>1. Personal Details</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="name">Full Name</Label><Input id="name" name="name" value={formData.name} onChange={handleFormChange} /></div>
                <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" value={formData.email} onChange={handleFormChange} /></div>
                <div className="space-y-2"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" value={formData.phone} onChange={handleFormChange} /></div>
                <div className="space-y-2"><Label htmlFor="linkedin">LinkedIn URL</Label><Input id="linkedin" name="linkedin" value={formData.linkedin} onChange={handleFormChange} /></div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>2. Work Experience</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {formData.workExperience.map((exp) => (
                  <div key={exp.id} className="p-4 border rounded-md space-y-2 relative">
                    {formData.workExperience.length > 1 && <Button variant="destructive" size="sm" className="absolute top-2 right-2 px-2 py-1 h-auto" onClick={() => removeWorkExperience(exp.id)}>X</Button>}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>Job Title</Label><Input name="jobTitle" value={exp.jobTitle} onChange={e => handleWorkExperienceChange(exp.id, e)} /></div>
                        <div className="space-y-2"><Label>Company</Label><Input name="company" value={exp.company} onChange={e => handleWorkExperienceChange(exp.id, e)} /></div>
                        <div className="space-y-2"><Label>Start Date</Label><Input name="startDate" placeholder="e.g., Jan 2020" value={exp.startDate} onChange={e => handleWorkExperienceChange(exp.id, e)} /></div>
                        <div className="space-y-2"><Label>End Date</Label><Input name="endDate" placeholder="e.g., Present" value={exp.endDate} onChange={e => handleWorkExperienceChange(exp.id, e)} /></div>
                    </div>
                    <div className="space-y-2"><Label>Description / Responsibilities</Label><Textarea name="description" value={exp.description} onChange={e => handleWorkExperienceChange(exp.id, e)} placeholder="Describe your role and achievements. AI will turn this into bullet points."/></div>
                  </div>
                ))}
                <Button variant="outline" onClick={addWorkExperience}>Add Experience</Button>
              </CardContent>
            </Card>
            
            <Card>
                <CardHeader><CardTitle>3. Education</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                     {formData.education.map((edu) => (
                        <div key={edu.id} className="p-4 border rounded-md space-y-2 relative">
                            {formData.education.length > 1 && <Button variant="destructive" size="sm" className="absolute top-2 right-2 px-2 py-1 h-auto" onClick={() => removeEducation(edu.id)}>X</Button>}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2"><Label>Institution</Label><Input name="institution" value={edu.institution} onChange={e => handleEducationChange(edu.id, e)} /></div>
                                <div className="space-y-2"><Label>Degree</Label><Input name="degree" value={edu.degree} onChange={e => handleEducationChange(edu.id, e)} /></div>
                                <div className="space-y-2"><Label>Start Date</Label><Input name="startDate" placeholder="e.g., Sep 2016" value={edu.startDate} onChange={e => handleEducationChange(edu.id, e)} /></div>
                                <div className="space-y-2"><Label>End Date</Label><Input name="endDate" placeholder="e.g., May 2020" value={edu.endDate} onChange={e => handleEducationChange(edu.id, e)} /></div>
                            </div>
                        </div>
                    ))}
                    <Button variant="outline" onClick={addEducation}>Add Education</Button>
                </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>4. Skills</CardTitle></CardHeader>
              <CardContent>
                <Label>Skills</Label>
                <Textarea name="skills" value={formData.skills} onChange={handleFormChange} placeholder="List your skills, comma separated (e.g., React, TypeScript, Node.js)"/>
              </CardContent>
            </Card>
            
            <Button size="lg" className="w-full text-lg" onClick={handleGenerateResume} disabled={isLoading}>
                {isLoading ? <><Spinner className="mr-2 h-5 w-5"/> Generating...</> : 'Generate Resume with AI'}
            </Button>
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
          </div>

          <div className="sticky top-24">
            <Card className="min-h-[80vh] max-h-[80vh] overflow-y-auto">
              <CardHeader><CardTitle>AI Generated Resume</CardTitle></CardHeader>
              <CardContent>
                {isLoading && (
                  <div className="flex flex-col items-center justify-center h-96">
                    <Spinner className="h-10 w-10"/>
                    <p className="mt-4 text-muted-foreground">Generating your resume...</p>
                  </div>
                )}
                {!isLoading && !generatedResume && (
                  <div className="flex flex-col items-center justify-center h-96 text-center">
                    <p className="text-muted-foreground">Your generated resume will appear here.</p>
                  </div>
                )}
                {generatedResume && (
                    <div className="prose prose-invert prose-sm max-w-none">
                        <div className="text-center">
                            <h2 className="text-2xl font-bold mb-0">{formData.name}</h2>
                            <p className="text-muted-foreground mt-1">{formData.email} | {formData.phone} | {formData.linkedin}</p>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between items-center mb-2 pb-1 border-b"><h3 className="text-lg font-semibold">Summary</h3><Button variant="ghost" size="sm" onClick={handleHumanizeSummary} disabled={humanizingSection === 'summary'}>{humanizingSection === 'summary' ? <Spinner className="h-4 w-4"/> : <MagicWandIcon />}Humanize</Button></div>
                                <p className="text-muted-foreground">{generatedResume.summary}</p>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-2 pb-1 border-b">Experience</h3>
                                <div className="space-y-4">
                                    {generatedResume.experience.map((exp, i) => (<div key={i}><div className="flex justify-between font-medium"><h4>{exp.jobTitle}</h4><span>{exp.dates}</span></div><p className="text-muted-foreground">{exp.company}</p><ul className="list-disc list-inside mt-1 space-y-1 text-muted-foreground">{exp.bulletPoints.map((pt, j) => <li key={j}>{pt}</li>)}</ul></div>))}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-2 pb-1 border-b">Education</h3>
                                {generatedResume.education.map((edu, i) => (<div key={i} className="flex justify-between mt-2"><div className="w-full"><h4 className="font-medium">{edu.university}</h4><p className="text-muted-foreground">{edu.degree}</p></div><span className="w-auto text-right">{edu.dates}</span></div>))}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold mb-2 pb-1 border-b">Skills</h3>
                                <p className="text-muted-foreground">{generatedResume.skills.join(', ')}</p>
                            </div>
                        </div>
                    </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

const MagicWandIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 h-4 w-4" {...props}><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8 19 13"/><path d="M15 9h.01"/><path d="M17.8 6.2 19 5"/><path d="M12 12V7.5"/><path d="m3 21 9-9"/><path d="M12.2 6.2 11 5"/></svg>
)

export default HomePage;
