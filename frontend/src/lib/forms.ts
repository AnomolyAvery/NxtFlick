import { SubmitButton } from '#/components/forms/submit-button';
import { TextField } from '#/components/forms/text-field';
import { createFormHook, createFormHookContexts } from '@tanstack/react-form';

const { fieldContext, formContext, useFieldContext, useFormContext } =
    createFormHookContexts();

const { useAppForm } = createFormHook({
    fieldComponents: {
        TextField,
    },
    formComponents: {
        SubmitButton,
    },
    fieldContext,
    formContext,
});

export { useAppForm, useFieldContext, useFormContext };
