import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes
} from 'react';

type BaseFieldProps = {
  label: ReactNode;
  name: string;
  hint?: ReactNode;
  wide?: boolean;
};

export function TextField({
  label,
  name,
  hint,
  wide,
  ...props
}: BaseFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${name}`;
  return (
    <div className={wide ? 'field field-wide' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <input {...props} className="input" id={id} name={name} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function TextAreaField({
  label,
  name,
  hint,
  wide = true,
  ...props
}: BaseFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = `f-${name}`;
  return (
    <div className={wide ? 'field field-wide' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <textarea {...props} className="input" id={id} name={name} />
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function SelectField({
  label,
  name,
  hint,
  wide,
  children,
  ...props
}: BaseFieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = `f-${name}`;
  return (
    <div className={wide ? 'field field-wide' : 'field'}>
      <label htmlFor={id}>{label}</label>
      <select {...props} className="input" id={id} name={name}>
        {children}
      </select>
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function CheckField({
  label,
  name,
  defaultChecked
}: {
  label: ReactNode;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span>{label}</span>
    </label>
  );
}
