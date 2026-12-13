import type { HTMLInputTypeAttribute } from 'react';
import { Field, FieldError, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import { useFieldContext } from '#/lib/forms';

type TextFieldProps = {
    label?: string;
    placeholder?: string;
    type?: HTMLInputTypeAttribute;
};

export function TextField({ label, placeholder, type }: TextFieldProps) {
    const field = useFieldContext<string | number>();
    const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

    const isNumber = type === 'number';

    return (
        <Field data-invalid={isInvalid}>
            {label && <FieldLabel htmlFor={field.name}>{label}</FieldLabel>}
            <Input
                id={field.name}
                name={field.name}
                type={type}
                placeholder={placeholder}
                step={isNumber ? 'any' : undefined}
                value={String(field.state.value ?? '')}
                aria-invalid={isInvalid}
                onBlur={(e) => {
                    field.handleBlur();

                    if (isNumber && e.target.value !== '') {
                        field.handleChange(Number(e.target.value));
                    }
                }}
                onChange={(e) => field.handleChange(e.target.value)}
            />
            {isInvalid && <FieldError errors={field.state.meta.errors} />}
        </Field>
    );
}
