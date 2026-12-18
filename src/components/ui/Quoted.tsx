/**
 * Wraps quote text in curly quotation marks. The opening mark hangs just
 * outside the text edge, so every line of the quote stays aligned.
 */
export function Quoted({ children }: React.PropsWithChildren) {
  return (
    <>
      <span className="-ml-[0.42em]">“</span>
      {children}”
    </>
  )
}
