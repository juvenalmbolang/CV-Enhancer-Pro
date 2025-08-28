export type UserInformation = {
  photo_name?: string | null;
  personnalInformation?: PersonnalInformation;
  userExperience?: UserExperience[];
  userEducation?: UserEducation[];
  userLanguage?: UserLanguage[];
  profile?: string;
  skills?: string;
  hobbies?: string;
  profileTitle?: string;
  skillTitle?: string;
  hobbiesTitle?: string;
  experienceTitle?: string;
  educationTitle?: string;
  realisationTitle?: string;
  certifTitle?: string;
  refTitle?: string;
  softwareTitle?: string;
  qualityTitle?: string;
  userRealisation?: UserRealisation[];
  userReference?: UserReference[];
  userCertification?: UserCertifications[];
  qualities?: string;
  software?: string;
  signatureImg?: string | null;
  signatureText?: string;
  contactTitle?: string;
  languageTitle?: string;
  extraSection1?: ExtraSectionType;
  extraSection2?: ExtraSectionType;
};

export type PersonnalInformation = {
  firstName?: string;
  lastName?: string;
  photo?: File | null;
  jobtitle?: string;
  adress?: { label: string; icon?: string };
  phone?: { label: string; icon?: string };
  email?: { label: string; icon?: string };
  birthDate?: { label: string; icon?: string };
  maritalStatus?: { label: string; icon?: string };
  linkedIn?: string;
  website?: { label: string; icon?: string };
  drivingLicence?: string;
  numberFne?: string;
  facebook?: string;
};
export type UserExperience = {
  poste?: string;
  city?: string;
  companyName?: string;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  taskDescription?: string;
};

export type UserEducation = {
  diplome?: string;
  speciality?: string;
  schoolName?: string;
  schoolCity?: string;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
};

export type UserLanguage = {
  label: string;
  level: string;
};

export type UserReference = {
  name?: string;
  contact?: string;
  jobTitle?: string;
  companyName?: string;
  companyCity?: string;
};

export type UserCertifications = {
  endYear?: string;
  name?: string;
  description?: string;
};

export type UserRealisation = {
  description?: string;
  date?: string;
  speciality?: string;
};

export type ExtraSectionType = {
  title?: string;
  description?: string;
};
