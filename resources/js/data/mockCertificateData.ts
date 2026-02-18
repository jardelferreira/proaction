import { CertificateData, DynamicField, CertificateTemplate, CertificateElement } from '@/types/certificate';

// Mock certificate data that simulates real data
export const mockCertificateData: CertificateData = {
    student_name: "John Doe",
    course_name: "Advanced React Course",
    workload: "40 hours",
    issue_date: "2026-01-10",
    certificate_id: "CERT-2026-0001",
    instructor_name: "Mary Johnson",
    organization_name: "Tech Academy",
};

// Available dynamic fields for the editor
export const dynamicFields: DynamicField[] = [
    {
        key: 'student_name',
        label: 'Student Name',
        placeholder: '{{student_name}}',
        icon: 'User',
    },
    {
        key: 'course_name',
        label: 'Course Name',
        placeholder: '{{course_name}}',
        icon: 'GraduationCap',
    },
    {
        key: 'workload',
        label: 'Workload',
        placeholder: '{{workload}}',
        icon: 'Clock',
    },
    {
        key: 'issue_date',
        label: 'Issue Date',
        placeholder: '{{issue_date}}',
        icon: 'Calendar',
    },
    {
        key: 'certificate_id',
        label: 'Certificate ID',
        placeholder: '{{certificate_id}}',
        icon: 'Hash',
    },
    {
        key: 'instructor_name',
        label: 'Instructor',
        placeholder: '{{instructor_name}}',
        icon: 'UserCheck',
    },
    {
        key: 'organization_name',
        label: 'Organization',
        placeholder: '{{organization_name}}',
        icon: 'Building',
    },
];

// A4 Landscape dimensions in pixels (at 96 DPI)
export const A4_LANDSCAPE = {
    width: 1123, // ~297mm
    height: 794, // ~210mm
};

// Helper function to generate unique IDs
export const generateId = (): string => {
    return `el_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Helper function to replace placeholders with actual data
export const replacePlaceholders = (
    content: string,
    data: Record<string, string>
): string => {
    let result = content;
    Object.entries(data).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        result = result.replace(new RegExp(placeholder, 'g'), value);
    });
    return result;
};

// Default text element factory
export const createTextElement = (
    content: string,
    x: number = 100,
    y: number = 100
): CertificateElement => ({
    id: generateId(),
    type: 'text',
    position: { x, y },
    size: { width: 300, height: 50 },
    content,
    style: {
        fontFamily: 'Inter',
        fontSize: 16,
        fontWeight: 400,
        color: '#1a1a2e',
        textAlign: 'center',
    },
});

// Default certificate template
export const defaultTemplate: CertificateTemplate = {
    id: 'template_default',
    name: 'Classic Certificate',
    width: A4_LANDSCAPE.width,
    height: A4_LANDSCAPE.height,
    backgroundColor: '#ffffff',
    backCoverBackgroundColor: '#fafafa',
    variableDefaults: { ...mockCertificateData },
    showValidationQR: true,
    validationQRSize: 60,
    validationQRPosition: { x: 40, y: 40 },
    showCourseInfoQR: true,
    courseInfoQRSize: 80,
    courseInfoQRPosition: { x: 40, y: 40 },
    elements: [
        {
            id: generateId(),
            type: 'text',
            position: { x: 412, y: 80 },
            size: { width: 300, height: 60 },
            content: 'CERTIFICATE',
            style: {
                fontFamily: 'Playfair Display',
                fontSize: 42,
                fontWeight: 700,
                color: '#c9a227',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 412, y: 150 },
            size: { width: 300, height: 40 },
            content: 'OF COMPLETION',
            style: {
                fontFamily: 'Inter',
                fontSize: 18,
                fontWeight: 400,
                color: '#666666',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 312, y: 230 },
            size: { width: 500, height: 40 },
            content: 'This is to certify that',
            style: {
                fontFamily: 'Inter',
                fontSize: 16,
                fontWeight: 400,
                color: '#444444',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 212, y: 280 },
            size: { width: 700, height: 70 },
            content: '{{student_name}}',
            style: {
                fontFamily: 'Great Vibes',
                fontSize: 48,
                fontWeight: 400,
                color: '#1a1a2e',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 262, y: 370 },
            size: { width: 600, height: 40 },
            content: 'has successfully completed the course',
            style: {
                fontFamily: 'Inter',
                fontSize: 16,
                fontWeight: 400,
                color: '#444444',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 212, y: 420 },
            size: { width: 700, height: 50 },
            content: '{{course_name}}',
            style: {
                fontFamily: 'Playfair Display',
                fontSize: 28,
                fontWeight: 600,
                color: '#1a1a2e',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 362, y: 490 },
            size: { width: 400, height: 30 },
            content: 'with a workload of {{workload}}',
            style: {
                fontFamily: 'Inter',
                fontSize: 14,
                fontWeight: 400,
                color: '#666666',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 150, y: 620 },
            size: { width: 250, height: 80 },
            content: '{{instructor_name}}\nInstructor',
            style: {
                fontFamily: 'Inter',
                fontSize: 14,
                fontWeight: 500,
                color: '#444444',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 437, y: 620 },
            size: { width: 250, height: 80 },
            content: '{{issue_date}}\nDate',
            style: {
                fontFamily: 'Inter',
                fontSize: 14,
                fontWeight: 500,
                color: '#444444',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 724, y: 620 },
            size: { width: 250, height: 80 },
            content: '{{organization_name}}',
            style: {
                fontFamily: 'Inter',
                fontSize: 14,
                fontWeight: 500,
                color: '#444444',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 412, y: 740 },
            size: { width: 300, height: 25 },
            content: 'ID: {{certificate_id}}',
            style: {
                fontFamily: 'Inter',
                fontSize: 11,
                fontWeight: 400,
                color: '#999999',
                textAlign: 'center',
            },
        },
    ],
    backCoverElements: [
        {
            id: generateId(),
            type: 'text',
            position: { x: 412, y: 50 },
            size: { width: 300, height: 40 },
            content: 'COURSE SYLLABUS',
            style: {
                fontFamily: 'Playfair Display',
                fontSize: 24,
                fontWeight: 700,
                color: '#1a1a2e',
                textAlign: 'center',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 100, y: 120 },
            size: { width: 450, height: 350 },
            content: `Course Content:

• Introduction to core concepts
• Practical applications and exercises
• Advanced techniques and best practices
• Real-world project development
• Final assessment and certification

Learning Objectives:
- Understand fundamental principles
- Apply knowledge in practical scenarios
- Develop problem-solving skills
- Build portfolio-worthy projects`,
            style: {
                fontFamily: 'Inter',
                fontSize: 13,
                fontWeight: 400,
                color: '#444444',
                textAlign: 'left',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 600, y: 120 },
            size: { width: 400, height: 200 },
            content: `Instructor Information:

{{instructor_name}}
Senior Instructor

Experience: 10+ years in the field
Specializations: Web Development,
Software Architecture`,
            style: {
                fontFamily: 'Inter',
                fontSize: 13,
                fontWeight: 400,
                color: '#444444',
                textAlign: 'left',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 600, y: 350 },
            size: { width: 400, height: 150 },
            content: `Issuing Institution:

{{organization_name}}
Accredited Education Provider

Website: www.techacademy.example.com
Contact: contact@techacademy.example.com`,
            style: {
                fontFamily: 'Inter',
                fontSize: 13,
                fontWeight: 400,
                color: '#444444',
                textAlign: 'left',
            },
        },
        {
            id: generateId(),
            type: 'text',
            position: { x: 100, y: 550 },
            size: { width: 900, height: 60 },
            content: `This certificate validates the successful completion of {{course_name}} with {{workload}} of instruction.
Certificate ID: {{certificate_id}} | Issue Date: {{issue_date}}`,
            style: {
                fontFamily: 'Inter',
                fontSize: 11,
                fontWeight: 400,
                color: '#666666',
                textAlign: 'center',
            },
        },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
};

// Sample templates for template management
export const sampleTemplates: CertificateTemplate[] = [
    defaultTemplate,
    {
        ...defaultTemplate,
        id: 'template_modern',
        name: 'Modern Minimal',
        elements: defaultTemplate.elements.map(el => ({
            ...el,
            id: generateId(),
            style: {
                ...el.style,
                fontFamily: el.style?.fontFamily === 'Great Vibes' ? 'Playfair Display' : 'Inter' as const,
            },
        })),
        backCoverElements: defaultTemplate.backCoverElements.map(el => ({
            ...el,
            id: generateId(),
        })),
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];

export function createImageElement(x: number, y: number): CertificateElement {
    return {
        id: generateId(),
        type: 'image',
        position: { x, y },
        size: { width: 200, height: 200 },
        rotation: 0,
        src: undefined,
        objectFit: 'contain',
        opacity: 1,
    };
}

export function createSignatureLineElement(x: number, y: number): CertificateElement {
    return {
        id: generateId(),
        type: 'shape',
        position: { x, y },
        size: { width: 260, height: 2 },
        content: 'Signature',

        style: {
            fontFamily: 'Inter',
            fontSize: 12,
            fontWeight: 500,
            color: '#000000',
            textAlign: 'center',
        },

        rotation: 0,
        locked: false,
    };
}

export type ImageItem = {
    id: string;
    src: string;
};

export const imageLibrary: ImageItem[] = [
    {
        id: 'logo-1',
        src: '/storage/templates/logo1.png',
    },
    {
        id: 'logo-2',
        src: '/storage/templates/logo2.png',
    },
    {
        id: 'seal-1',
        src: '/storage/templates/seal.png',
    },
    {
        id: 'background',
        src: '/storage/templates/certificate-background.png',
    },
    {
        id: 'cert-9001',
        src: '/storage/templates/cert-iso-9001.png',
    },
    {
        id: 'cert-2',
        src: '/storage/templates/mold-cert-2.png',
    },
];
export const publicImageLibrary: ImageItem[] = [
    {
        id: 'logo-1',
        src: '/storage/templates/logo1.png',
    },
    {
        id: 'logo-2',
        src: '/storage/templates/logo2.png',
    },
];


export function createListElement(
  x: number,
  y: number
): CertificateElement {
  return {
    id: generateId(),
    type: 'list',

    position: { x, y },
    size: { width: 320, height: 160 },

    content: "First item\nSecond item\nThird item",

    listStyle: 'ordered',
    listStart: 1,
    style: {
      fontFamily: 'Inter',
      fontSize: 14,
      fontWeight: 400,
      color: '#000',
      textAlign: 'left',
    },
  };
}
