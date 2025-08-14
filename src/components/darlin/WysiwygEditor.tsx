
'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { WysiwygToolbar } from './WysiwygToolbar';
import { cn } from '@/lib/utils';
import { Pilcrow } from 'lucide-react';

const content = `
  <h2>
    Hi there,
  </h2>
  <p>
    this is a <em>basic</em> example of <strong>tiptap</strong>.
    Why not write a little code snippet?
  </p>
  <pre><code class="language-javascript">for (var i=1; i <= 20; i++)
{
  if (i % 15 == 0)
    console.log("FizzBuzz");
  else if (i % 3 == 0)
    console.log("Fizz");
  else if (i % 5 == 0)
    console.log("Buzz");
  else
    console.log(i);
}</code></pre>
  <p>
    I know, I know, this is impressive. It’s okay, you can admit it.
  </p>
  <ul>
    <li>
      That’s a bullet list with one item.
    </li>
  </ul>
  <p>
    And that’s a paragraph.
  </p>
`;

interface WysiwygEditorProps {
    className?: string;
}

export function WysiwygEditor({ className }: WysiwygEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false, 
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false, 
        },
      }),
    ],
    content,
    editorProps: {
        attributes: {
            class: 'prose dark:prose-invert prose-sm sm:prose-base lg:prose-lg xl:prose-2xl m-5 focus:outline-none',
        },
    },
  });

  return (
    <Card className={cn("shadow-lg", className)}>
        <CardHeader>
            <CardTitle className="flex items-center">
                <Pilcrow className="h-6 w-6 mr-2 text-accent" />
                Your Scratchpad
            </CardTitle>
            <CardDescription>
                Use this space to draft notes, structure thoughts, or write anything you need.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="border rounded-md">
                <WysiwygToolbar editor={editor} />
                <EditorContent editor={editor} />
            </div>
        </CardContent>
    </Card>
  );
}
