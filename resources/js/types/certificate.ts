// Certificate element types
export type ElementType = 'text' | 'image' | 'shape' | 'list';

export type CertificateElementType = | 'text' | 'image' | 'shape' | 'list';

export type FontFamily =
    | 'Inter'
    | 'Playfair Display'
    | 'Great Vibes'
    | 'Georgia'
    | 'Times New Roman';

export type TextAlign = 'left' | 'center' | 'right';

export type ListStyleType =
    | 'ordered'
    | 'unordered'
    | 'none';

export interface Position {
    x: number;
    y: number;
}

export interface Size {
    width: number;
    height: number;
}

export interface TextStyle {
    fontFamily: FontFamily;
    fontSize: number;
    fontWeight: number;
    color: string;
    textAlign: TextAlign;
    italic?: boolean;
    underline?: boolean;
}

export interface CertificateElement {
    id: string;
    type: ElementType;
    position: Position;
    size: Size;

    // TEXT
    content?: string;
    style?: Partial<TextStyle>;

    // IMAGE
    src?: string;
    objectFit?: 'contain' | 'cover';
    opacity?: number;

    rotation?: number;
    locked?: boolean;
    listMode?: 'ordered' | 'unordered';
    listStyle?: ListStyleType;
    listStart?: number;

}

export type IndentNode = {
  text: string;
  children: IndentNode[];
};

export interface CertificateTemplate {
    id: string;
    name: string;
    width: number;
    height: number;
    backgroundImage?: string;
    backgroundColor: string;
    variableDefaults: Record<string, string>;
    elements: CertificateElement[];
    // Back cover
    backCoverElements: CertificateElement[];
    backCoverBackgroundImage?: string;
    backCoverBackgroundColor?: string;
    // QR Codes
    showValidationQR?: boolean;
    validationQRSize?: number;
    validationQRPosition?: Position;
    showCourseInfoQR?: boolean;
    courseInfoQRSize?: number;
    courseInfoQRPosition?: Position;
    // Metadata
    createdAt: Date;
    updatedAt: Date;
}

// Mocked certificate data structure
export interface CertificateData {
    [key: string]: string;
    student_name: string;
    course_name: string;
    workload: string;
    issue_date: string;
    certificate_id: string;
    instructor_name: string;
    organization_name: string;
}

// Dynamic field definition
export interface DynamicField {
    key: string;
    label: string;
    placeholder: string;
    icon: string;
}

// Cover type
export type CoverType = 'front' | 'back';

// Editor state
export interface EditorState {
    selectedElementId: string | null;
    isDragging: boolean;
    isResizing: boolean;
    zoom: number;
    showGrid: boolean;
    showPreview: boolean;
    lockRatio: boolean
}


// export interface ImageElement {
//   id: string;
//   type: 'image';
//   position: {
//     x: number;
//     y: number;
//   };
//   size: {
//     width: number;
//     height: number;
//   };
//   rotation: number;

//   src?: string;        // URL final ou temp
//   objectFit: 'contain' | 'cover';
//   opacity: number;
//   locked?: boolean;
// }
