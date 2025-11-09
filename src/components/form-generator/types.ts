export type FieldType = 'text' | 'email' | 'password' | 'select' | 'checkbox';

export interface Field {
    type: FieldType;
    label: string;
    model: string;
    required?: boolean;
    minLength?: number;
    pattern?: string;
    options?: string[];
}

export interface Schema {
    fields: Field[];
}
