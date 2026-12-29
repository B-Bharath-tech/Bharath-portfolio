import { Children, cloneElement, isValidElement, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

function getTextContent(children) {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }

  if (Array.isArray(children)) {
    return children.map(getTextContent).join('');
  }

  if (isValidElement(children)) {
    if (children.type === 'br') return ' ';
    return getTextContent(children.props.children);
  }

  return '';
}

function animateText(children, mode, state) {
  if (typeof children === 'string' || typeof children === 'number') {
    const tokens = String(children).split(/(\s+)/u);

    return tokens.map((token) => {
      if (!token || /^\s+$/u.test(token)) return token;

      const wordIndex = state.wordIndex;
      state.wordIndex += 1;
      const leftToRight = mode === 'letters';
      const hidden = leftToRight
        ? { opacity: 0, y: 4, clipPath: 'inset(0 100% 0 0)' }
        : { opacity: 0, y: 7 };
      const visible = leftToRight
        ? { opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0)' }
        : { opacity: 1, y: 0 };

      return (
        <motion.span
          className={`scroll-text-word${leftToRight ? ' scroll-text-word--reveal' : ''}`}
          key={`word-${wordIndex}`}
          initial={state.reducedMotion ? false : hidden}
          animate={state.reducedMotion || state.inView ? visible : hidden}
          transition={state.transition(wordIndex, leftToRight)}
        >
          {token}
        </motion.span>
      );
    });
  }

  if (Array.isArray(children)) {
    return Children.map(children, (child) => animateText(child, mode, state));
  }

  if (isValidElement(children) && children.props.children != null) {
    return cloneElement(children, {
      children: animateText(children.props.children, mode, state),
    });
  }

  return children;
}

export default function ScrollText({ children, mode = 'words' }) {
  const textRef = useRef(null);
  const inView = useInView(textRef, {
    once: true,
    amount: 0.15,
    margin: '0px 0px -8% 0px',
  });
  const reducedMotion = useReducedMotion();
  const textContent = getTextContent(children);
  const wordCount = textContent.trim().split(/\s+/u).filter(Boolean).length;
  const maxStagger = mode === 'letters' ? 0.07 : 0.024;
  const stagger = wordCount > 1
    ? Math.min(maxStagger, 0.7 / (wordCount - 1))
    : 0;
  const transition = (index, isLetter = false) => (
    reducedMotion
      ? { duration: 0 }
      : {
          duration: isLetter ? 0.28 : 0.32,
          delay: index * stagger,
          ease: [0.22, 1, 0.36, 1],
        }
  );
  const animatedChildren = animateText(children, mode, {
    inView: inView || reducedMotion,
    reducedMotion,
    transition,
    wordIndex: 0,
  });

  return (
    <span className="scroll-text" ref={textRef}>
      <span className="scroll-text-visual">
        {animatedChildren}
      </span>
    </span>
  );
}
