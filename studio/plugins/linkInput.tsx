/**
 * Every link box in the Studio: when the editor leaves it, a pasted address is tidied (studio/links.ts), so
 * "linkedin.com/company/x" becomes "https://linkedin.com/company/x" instead of a "Not a valid URL" error.
 * Registered for all `url` fields, and the Button block's "Where it goes", in sanity.config.ts.
 */
import { useCallback, type FocusEvent } from 'react';
import { set, unset, type InputProps, type StringInputProps } from 'sanity';
import { tidyLink } from '../links';

export function LinkInput(props: StringInputProps) {
  const { onChange, value, elementProps } = props;
  const onBlur = useCallback(
    (e: FocusEvent<HTMLInputElement>) => {
      const fixed = tidyLink(e.currentTarget.value);
      if (fixed !== (value ?? '')) onChange(fixed ? set(fixed) : unset());
      elementProps.onBlur(e);
    },
    [onChange, value, elementProps],
  );
  return props.renderDefault({ ...props, elementProps: { ...elementProps, onBlur } } as InputProps);
}

/** Is this field a link box? Any field of type url (or one built on it), and the Button block's href. */
export function isLinkField(props: InputProps): boolean {
  for (let t: InputProps['schemaType'] | undefined = props.schemaType; t; t = t.type) if (t.name === 'url') return true;
  return props.schemaType.jsonType === 'string' && props.path[props.path.length - 1] === 'href';
}
