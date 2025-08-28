import z from 'zod';

export const ExtraSectionSchema = z.object({
    title: z.string().optional(),
    description: z.string().optional(),
});

export const UserRealisationSchema = z.object({
    description: z.string().optional(),
    date: z.string().optional(),
    speciality: z.string().optional(),
});

export const UserCertificationsSchema = z.object({
    endYear: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
});

export const UserReferenceSchema = z.object({
    name: z.string().optional(),
    contact: z.string().optional(),
    jobTitle: z.string().optional(),
    companyName: z.string().optional(),
    companyCity: z.string().optional(),
});

export const UserLanguageSchema = z.object({
    label: z.string(),
    level: z.string(),
});

export const UserEducationSchema = z.object({
    diplome: z.string().optional(),
    speciality: z.string().optional(),
    schoolName: z.string().optional(),
    schoolCity: z.string().optional(),
    startMonth: z.string().optional(),
    startYear: z.string().optional(),
    endMonth: z.string().optional(),
    endYear: z.string().optional(),
});

export const UserExperienceSchema = z.object({
    poste: z.string().optional(),
    city: z.string().optional(),
    companyName: z.string().optional(),
    startMonth: z.string().optional(),
    startYear: z.string().optional(),
    endMonth: z.string().optional(),
    endYear: z.string().optional(),
    taskDescription: z.string().optional(),
});

export const PersonnalInformationSchema = z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    photo: z.any().optional().nullable(),
    jobtitle: z.string().optional(),
    adress: z.object({ label: z.string(), icon: z.string().optional() }).optional(),
    phone: z.object({ label: z.string(), icon: z.string().optional() }).optional(),
    email: z.object({ label: z.string(), icon: z.string().optional() }).optional(),
    birthDate: z.object({ label: z.string(), icon: z.string().optional() }).optional(),
    maritalStatus: z.object({ label: z.string(), icon: z.string().optional() }).optional(),
    linkedIn: z.string().optional(),
    website: z.object({ label: z.string(), icon: z.string().optional() }).optional(),
    drivingLicence: z.string().optional(),
    numberFne: z.string().optional(),
    facebook: z.string().optional(),
});

export const userInformationSchema = z.object({
    photo_name: z.string().nullable().optional(),
    personnalInformation: PersonnalInformationSchema.optional(),
    userExperience: z.array(UserExperienceSchema).optional(),
    userEducation: z.array(UserEducationSchema).optional(),
    userLanguage: z.array(UserLanguageSchema).optional(),
    profile: z.string().optional(),
    skills: z.string().optional(),
    hobbies: z.string().optional(),
    profileTitle: z.string().optional(),
    skillTitle: z.string().optional(),
    hobbiesTitle: z.string().optional(),
    experienceTitle: z.string().optional(),
    educationTitle: z.string().optional(),
    realisationTitle: z.string().optional(),
    certifTitle: z.string().optional(),
    refTitle: z.string().optional(),
    softwareTitle: z.string().optional(),
    qualityTitle: z.string().optional(),
    userRealisation: z.array(UserRealisationSchema).optional(),
    userReference: z.array(UserReferenceSchema).optional(),
    userCertification: z.array(UserCertificationsSchema).optional(),
    qualities: z.string().optional(),
    software: z.string().optional(),
    signatureImg: z.string().nullable().optional(),
    signatureText: z.string().optional(),
    contactTitle: z.string().optional(),
    languageTitle: z.string().optional(),
    extraSection1: ExtraSectionSchema.optional(),
    extraSection2: ExtraSectionSchema.optional(),
});