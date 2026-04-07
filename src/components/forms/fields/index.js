export { default as TextField } from './TextField';
export { default as TextareaField } from './TextareaField';
export { default as SelectField } from './SelectField';
export { default as RadioField } from './RadioField';
export { default as CheckboxField } from './CheckboxField';
export { default as FileField } from './FileField';
export { default as RatingField } from './RatingField';
export { default as ScaleField } from './ScaleField';
export { default as DateField } from './DateField';
export { default as QuizField } from './QuizField';

import TextField from './TextField';
import TextareaField from './TextareaField';
import SelectField from './SelectField';
import RadioField from './RadioField';
import CheckboxField from './CheckboxField';
import FileField from './FileField';
import RatingField from './RatingField';
import ScaleField from './ScaleField';
import DateField from './DateField';
import QuizField from './QuizField';

const FIELD_MAP = {
  text: TextField,
  email: TextField,
  phone: TextField,
  url: TextField,
  number: TextField,
  textarea: TextareaField,
  long_text: TextareaField,
  select: SelectField,
  dropdown: SelectField,
  radio: RadioField,
  checkbox: CheckboxField,
  multi_select: CheckboxField,
  file: FileField,
  file_upload: FileField,
  rating: RatingField,
  scale: ScaleField,
  linear_scale: ScaleField,
  date: DateField,
  quiz: QuizField,
};

export function getFieldComponent(type) {
  return FIELD_MAP[type] || TextField;
}
