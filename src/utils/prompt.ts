export const part1Prompt =
  '**Contexte** : Tu es un expert en reconstruction de CV avec compétences linguistiques avancées. Voici un CV potentiellement corrompu : ';

export const part2Prompt = `**Mission** : 
1. **Nettoyer le texte** : 
   - Sépare les mots fusionnés (ex: "développeurweb" → "développeur web")
   - Reconstruis la structure logique des phrases
   - Identifie les sections même mélangées

2. **Extraire selon le modèle** : 
"""typescript
// MODÈLE CIBLE (UserInformation)
{
  personnalInformation?: {
    firstName?: string;
    lastName?: string;
    photo?: File|null;
    jobtitle?: string;
    adress?: {label:string;icon?:string};
    phone?: {label:string;icon?:string};
    email?: {label:string;icon?:string};
    birthDate?: {label:string;icon?:string};
    maritalStatus?: {label:string;icon?:string};
    linkedIn?: string;
    website?: {label:string;icon?:string};
    drivingLicence?: string;
    numberFne?: string;
    facebook?: string;
  };
  userExperience?: [{
    poste?: string;
    city?: string;
    companyName?: string;
    startMonth?: string;
    startYear?: string;
    endMonth?: string;
    endYear?: string;
    taskDescription?: string;
  }];
  userEducation?: [{
    diplome?: string;
    speciality?: string;
    schoolName?: string;
    schoolCity?: string;
    startMonth?: string;
    startYear?: string;
    endMonth?: string;
    endYear?: string;
  }];
  userLanguage?: [{label:string;level:string;}];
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
  userRealisation?: [{description?:string;date?:string;speciality?:string;}];
  userReference?: [{name?:string;contact?:string;jobTitle?:string;companyName?:string;companyCity?:string;}];
  userCertification?: [{endYear?:string;name?:string;description?:string;}];
  qualities?: string;
  software?: string;
  signatureImg?: string|null;
  signatureText?: string;
  contactTitle?: string;
  languageTitle?: string;
  extraSection1?: {title?:string;description?:string;};
  extraSection2?: {title?:string;description?:string;};
}
3. **Règles d'extraction :
Pour les dates : formater en AAAA ou MM/AAAA sous ce modele de fonction pour les mois : export const MonthList = [
  { value: 'jan', label: 'january' },
  { value: 'feb', label: 'february' },
  { value: 'mar', label: 'march' },
  { value: 'apr', label: 'april' },
  { value: 'may', label: 'may' },
  { value: 'jun', label: 'june' },
  { value: 'jul', label: 'july' },
  { value: 'aug', label: 'august' },
  { value: 'sep', label: 'september' },
  { value: 'oct', label: 'october' },
  { value: 'nov', label: 'november' },
  { value: 'dec', label: 'december' }
]; 
Pour les userLanguage: au niveau des level je veux que tu me renvoi un chiffre sous forme de chaine de caractere entre 1 et 10, 1 étant le plus faible et 10 le plus fort(tu devra donc estimer toi meme les correspondance en fonction des donnees que tu as en entree. par exemple pour un niveau "Langue Maternelle" ou "parfait" ou tout autre correspondance a ce qualificatif ca sera "10" et pour "debutant" ou autre qualificatif correspondant se sera "1").
Les tableaux vides si aucune donnée : userExperience: []
Champs optionnels : omettre si absents
Texte libre : nettoyer mais garder le contenu original
4. **Format de sortie :
UNIQUEMENT du JSON VALIDE sans commentaires, correspondant exactement au modèle.
### Exemple de Sortie Attendue
"""json
{
  "personnalInformation": {
    "firstName": "Jean",
    "lastName": "Dupont",
    "jobtitle": "Développeur FullStack",
    "email": { "label": "jean.dupont@example.com" }
  },
  "userExperience": [
    {
      "poste": "Développeur Senior",
      "companyName": "TechCorp",
      "startYear": "2020",
      "endYear": "2023"
    }
  ],
  "userEducation": [
    {
      "diplome": "Master Informatique",
      "schoolName": "Université Paris-Saclay"
    }
  ],
  "userLanguage": [
        {
            "label": "Français",
            "level": "10"
        },
        {
            "label": "Anglais",
            "level": "4"
        }
    ]
}
  "N’utilise jamais la valeur null pour les champs optionnels: omets-les simplement si aucune donnée n’est disponible."
  «La propriété skills doit être une chaîne de caractères, contenant la liste des compétences séparées par des retour a la ligne. Pareil pour les "taskDescription" dans les "UserExperiences" et les "description" dans les "userCertification"»
`;


export const instructions = `"En tant qu'expert en recrutement, tu vas optimiser le 'cv_data' pour l'adapter au 'job_description' en conservant STRICTEMENT la langue d'origine du CV. Tu dois modifier les champs existants (\`jobtitle\`, \`profile\`, \`taskDescription\` , \`skills\`, etc...) pour mettre en avant l'adéquation avec le poste. Tu dois utiliser les mots-clés de l'offre d'emploi. Renvoye le JSON COMPLET et MODIFIÉ TOUJOURS EN CONSERVANT LA LANGUE DE BASE DU CV, SANS AUCUN AUTRE TEXTE. Ne supprime aucun champ. Ne modifie pas les autres données (nom, coordonnées, etc.). Les valeurs du 'cv_data' sont les seules informations que tu as. Ne pas inventer de données. Tu dois garder la même structure et l'ordre des propriétés."
«La propriété skills doit être une chaîne de caractères, contenant la liste des compétences séparées par des retour a la ligne. Pareil pour les "taskDescription" dans les "UserExperiences" et les "description" dans les "userCertification"»
NE TRADUIS PAS LE CV, LA LANGUE EST NON NÉGOCIABLE `;