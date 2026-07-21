import {PortableText, type PortableTextComponents} from '@portabletext/react';
import Image from 'next/image';
import {urlFor} from '@/sanity/image';
import {Prose} from '@/components/ui/Prose';

const components: PortableTextComponents = {
  types: {
    image: ({value}) => (
      <figure className="my-6">
        <Image
          src={urlFor(value).width(1200).fit('max').auto('format').url()}
          alt={value.alt ?? ''}
          width={1200}
          height={800}
          className="h-auto w-full rounded-xl border border-border"
        />
        {value.caption && (
          <figcaption className="mt-2 text-center text-sm text-text-muted">{value.caption}</figcaption>
        )}
      </figure>
    )
  },
  block: {
    h2: ({children}) => <h2 className="mt-12 mb-4 font-display text-2xl text-text">{children}</h2>,
    h3: ({children}) => <h3 className="mt-8 mb-2 font-display text-xl text-text">{children}</h3>,
    blockquote: ({children}) => (
      <blockquote className="my-6 border-l-2 border-accent-world pl-4 italic text-text-muted">
        {children}
      </blockquote>
    )
  },
  marks: {
    link: ({value, children}) => (
      <a href={value?.href} rel="noopener noreferrer" className="text-accent-world underline">
        {children}
      </a>
    )
  }
};

export function PortableBody({value}: {value: unknown[]}) {
  return (
    <Prose>
      <PortableText value={value as never} components={components} />
    </Prose>
  );
}
