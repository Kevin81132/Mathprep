# MathPrep AA HL · 30 submitted questions

This review copy groups both submissions by website subsection. Original question IDs, prompts, calculator guidance, and worked solutions are preserved. Formatting has been tidied. The review notes identify selected overlap and verification findings. A full mathematical audit is pending.

## Review notes

- AAHL-001 and Q1.1.1 both decompose a three-factor rational summand, telescope and test a threshold. AAHL-001 has an unattainable threshold, while Q1.1.1 asks for the first index meeting a tolerance. Review this pair before counting both toward the uniqueness target.
- AAHL-002 and Q1.1.3 both recover terms from partial sums. Their later tasks differ: summing an indexed subsequence versus classifying whether the recovered sequence is arithmetic or geometric.
- Q1.1.5 uses repeated blocks and triangular boundaries. Compare it with the existing MathPrep question “Locating a block”.
- AAHL-001(c) asks for a smallest integer even though its solution establishes that none exists. Reword as “Determine whether such a positive integer exists. If it does, find the smallest one.”
- Q1.3.5(b) should explicitly choose a nonnegative integer n > 2(M−1), so that the index 2ⁿ is a positive integer.

## 1.1 Sequences, series and sigma notation (10 questions)

### AAHL-001 — The hidden telescoping structure

Subsection 1.1 · Calculator not permitted · 9 marks

**Question**

For positive integers \(n\), define
\[
S_n=\sum_{k=1}^{n}\frac{2k+3}{k(k+1)(k+2)}.
\]

(a) Express the summand in the form
\[
\frac{A}{k}+\frac{B}{k+1}+\frac{C}{k+2},
\]

where \(A,B,C\) are constants. [3]

(b) Hence obtain a simplified expression for \(S_n\). [3]

(c) Determine the smallest positive integer \(n\) for which
\[
S_n>\frac{19}{10}.
\]

Justify why no smaller integer satisfies the inequality. [3]

**Worked solution and marking scheme**

(a) Multiplying by \(k(k+1)(k+2)\),
\[
2k+3=A(k+1)(k+2)+Bk(k+2)+Ck(k+1).
\]

M1 — Establishes the partial fraction identity.

Substituting \(k=0,-1,-2\),
\[
A=\frac32,\quad B=-1,\quad C=-\frac12.
\]

A1 — Obtains \(A=\frac32\).

A1 — Obtains both remaining constants correctly.

(b) Rewrite the sum as
\[
S_n=\sum_{k=1}^{n}
\left[
\frac32\left(\frac1k-\frac1{k+1}\right)
+\frac12\left(\frac1{k+1}-\frac1{k+2}\right)
\right].
\]

M1 — Rearranges into telescoping differences.

Cancelling intermediate terms,
\[
S_n=\frac32\left(1-\frac1{n+1}\right)
+\frac12\left(\frac12-\frac1{n+2}\right).
\]

A1 — Retains the correct boundary terms.
\[
\boxed{S_n=\frac74-\frac{3}{2(n+1)}
-\frac1{2(n+2)}}.
\]

A1 — Obtains the simplified expression.

(c) Since \(n\) is positive,
\[
\frac{3}{2(n+1)}+\frac1{2(n+2)}>0.
\]

M1 — Examines the sign of the remainder.

Consequently,
\[
S_n<\frac74<\frac{19}{10}.
\]

R1 — Establishes an upper bound valid for every positive integer.
\[
\boxed{\text{No such positive integer exists.}}
\]

A1 — Correct conclusion.

Central solution idea: Decompose a rational summand into overlapping telescoping differences and use the exact partial sum to establish that a proposed threshold is unattainable.

### AAHL-002 — Recovering a sequence from its partial sums

Subsection 1.1 · Calculator not permitted · 9 marks

**Question**

A sequence \((u_n)\) has partial sums
\[
S_n=\sum_{k=1}^{n}u_k
=an^3+bn^2+cn,
\]

where \(a,b,c\in\mathbb R\).

It is known that
\[
u_1=2,\qquad u_3=14,\qquad u_5=42.
\]

(a) Determine \(a,b,c\). [4]

(b) Find an expression for
\[
T_m=\sum_{k=1}^{m}u_{2k}.
\]

[3]

(c) Determine whether there exists a positive integer \(m\) satisfying
\[
T_m=S_m.
\]

Justify your answer. [2]

You may use
\[
\sum_{k=1}^{m}k=\frac{m(m+1)}2,
\qquad
\sum_{k=1}^{m}k^2=\frac{m(m+1)(2m+1)}6.
\]

**Worked solution and marking scheme**

(a) Since \(S_0=0\),
\[
u_n=S_n-S_{n-1}.
\]

M1 — Uses the relationship between terms and partial sums.

Expanding,
\[
u_n=3an^2+(2b-3a)n+a-b+c.
\]

A1 — Obtains the correct quadratic expression.

The three conditions give
\[
\begin{aligned}
a+b+c&=2,\\
19a+5b+c&=14,\\
61a+9b+c&=42.
\end{aligned}
\]

M1 — Constructs and solves simultaneous equations.

Subtracting consecutive equations gives
\[
18a+4b=12,\quad 42a+4b=28.
\]

Hence
\[
\boxed{a=\frac23,\quad b=0,\quad c=\frac43}.
\]

A1 — Obtains all three constants.

(b) Substituting these constants,
\[
u_n=2n^2-2n+2.
\]

Therefore,
\[
u_{2k}=8k^2-4k+2.
\]

M1 — Identifies the even-indexed terms.
\[
T_m=8\frac{m(m+1)(2m+1)}6
-4\frac{m(m+1)}2+2m.
\]

A1 — Applies the summation identities correctly.
\[
\boxed{T_m=\frac{8m^3+6m^2+4m}{3}}.
\]

A1 — Obtains the simplified expression.

(c)
\[
T_m-S_m
=\frac{8m^3+6m^2+4m}{3}
-\frac{2m^3+4m}{3}
=2m^2(m+1).
\]

M1 — Forms and simplifies the difference.

For every positive integer \(m\), this difference is strictly positive.
\[
\boxed{\text{No positive integer solution exists.}}
\]

R1 — Justifies the conclusion over the entire domain.

Central solution idea: Recover individual terms by taking differences of polynomial partial sums, then construct a new series from an indexed subsequence.

### AAHL-003 — A moving window of consecutive terms

Subsection 1.1 · Calculator not permitted · 9 marks

**Question**

Let
\[
u_n=n^2-12n+20,\qquad n\in\mathbb Z^+.
\]

For positive integers \(m\) and \(p\), define
\[
W(m,p)=\sum_{k=m}^{m+p-1}u_k.
\]

(a) By changing the index of summation, show that
\[
W(m,p)=p\left[
(m-6)^2+(m-6)(p-1)
+\frac{(p-1)(2p-1)}6-16
\right].
\]

[4]

(b) For \(p=5\), determine the minimum possible value of \(W(m,5)\) and the corresponding value of \(m\). [3]

(c) Find all positive integers \(m\) for which \(W(m,5)\) is negative. [2]

You may use the standard formulas for the sums of consecutive integers and their squares.

**Worked solution and marking scheme**

(a) Complete the square:
\[
u_k=(k-6)^2-16.
\]

M1 — Rewrites the general term.

Set \(j=k-m\). Then
\[
W(m,p)=\sum_{j=0}^{p-1}
\left[(m+j-6)^2-16\right].
\]

M1 — Changes the summation index correctly.

Expanding,
\[
W(m,p)=p[(m-6)^2-16]
+2(m-6)\sum_{j=0}^{p-1}j
+\sum_{j=0}^{p-1}j^2.
\]

A1 — Obtains the correct expanded sum.

Using the standard summation formulas,
\[
\boxed{
W(m,p)=p\left[
(m-6)^2+(m-6)(p-1)
+\frac{(p-1)(2p-1)}6-16
\right]}.
\]

A1 — Obtains the required expression.

(b) Substituting \(p=5\),
\[
W(m,5)=5[(m-6)^2+4(m-6)-10].
\]

M1 — Specializes the general formula.

Completing the square,
\[
W(m,5)=5[(m-4)^2-14].
\]

A1 — Obtains the completed-square form.

The minimum occurs when \(m=4\), which is an admissible positive integer.
\[
\boxed{W_{\min}=-70,\quad m=4}.
\]

A1 — Obtains the minimum and its location.

(c)
\[
W(m,5)<0
\iff (m-4)^2<14.
\]

M1 — Establishes the relevant inequality.

Thus
\[
4-\sqrt{14}<m<4+\sqrt{14}.
\]

The positive integer solutions are
\[
\boxed{m\in\{1,2,3,4,5,6,7\}}.
\]

A1 — Identifies every admissible integer.

Central solution idea: Re-index a finite moving-window sum and optimize its value over discrete starting positions.

### AAHL-004 — Alternating weights and parity

Subsection 1.1 · Calculator not permitted · 10 marks

**Question**

For \(a\in\mathbb R\), define
\[
S_n(a)=\sum_{k=1}^{n}(-1)^{k-1}(k^2-ak).
\]

(a) By grouping consecutive terms in pairs, show that
\[
S_{2m}(a)=m(a-2m-1).
\]

[3]

(b) Obtain an expression for \(S_{2m+1}(a)\), where \(m\) is a non-negative integer. [2]

(c) Determine all real values of \(a\) such that
\[
S_{2m}(a)<0
\]

for every positive integer \(m\), and
\[
S_{2m+1}(a)>0
\]

for every non-negative integer \(m\). [3]

(d) For \(a=5\), find all positive integers \(n\) satisfying \(S_n(5)=0\). [2]

**Worked solution and marking scheme**

(a) Pair the terms indexed \(2j-1\) and \(2j\):
\[
\begin{aligned}
S_{2m}(a)
&=\sum_{j=1}^{m}
[(2j-1)^2-a(2j-1)\\
&\qquad -(2j)^2+2aj].
\end{aligned}
\]

M1 — Groups the alternating terms correctly.

Simplifying,
\[
S_{2m}(a)=\sum_{j=1}^{m}(a+1-4j).
\]

A1 — Obtains the correct paired summand.
\[
S_{2m}(a)=m(a+1)-2m(m+1)
=\boxed{m(a-2m-1)}.
\]

A1 — Obtains the required result.

(b)
\[
S_{2m+1}(a)=S_{2m}(a)+(2m+1)^2-a(2m+1).
\]

M1 — Adds the unpaired final term.

Simplifying and factorizing,
\[
\boxed{S_{2m+1}(a)=(m+1)(2m+1-a)}.
\]

A1 — Obtains the correct expression.

(c) For positive \(m\),
\[
S_{2m}(a)<0\iff a<2m+1.
\]

The strongest restriction occurs at \(m=1\), giving
\[
a<3.
\]

R1 — Identifies the necessary and sufficient even-index condition.

Similarly,
\[
S_{2m+1}(a)>0\iff a<2m+1.
\]

For non-negative \(m\), the strongest restriction occurs at \(m=0\), giving
\[
a<1.
\]

R1 — Correctly includes the odd-index boundary case.

Combining the restrictions,
\[
\boxed{a\in(-\infty,1)}.
\]

A1 — Obtains the complete parameter range.

(d) For even \(n=2m\),
\[
m(4-2m)=0.
\]

Since \(m>0\), \(m=2\), giving \(n=4\).

A1 — Obtains the even-index solution.

For odd \(n=2m+1\),
\[
(m+1)(2m-4)=0.
\]

Since \(m\geq0\), \(m=2\), giving \(n=5\).
\[
\boxed{n=4\text{ or }n=5}.
\]

A1 — Obtains the odd-index solution and completes the classification.

Central solution idea: Separate alternating partial sums according to parity and use the smallest admissible index to derive universal parameter restrictions.

### AAHL-005 — A recursively generated invariant

Subsection 1.1 · Calculator not permitted · 10 marks

**Question**

A sequence of positive real numbers is defined by
\[
u_1=t,\qquad
u_{n+1}=\frac{u_n}{1+u_n},
\qquad t>0.
\]

(a) Find an explicit expression for \(u_n\) in terms of \(n\) and \(t\). [3]

(b) Show that
\[
\sum_{k=1}^{n}u_ku_{k+1}
=\frac{nt^2}{1+nt}.
\]

[3]

(c) Define
\[
R_n=\frac{\displaystyle\sum_{k=1}^{n}u_ku_{k+1}}
{u_1u_{n+1}}.
\]

Determine \(R_n\) and explain why it is independent of \(t\). [2]

(d) Determine all values of \(t\) for which
\[
\sum_{k=1}^{n}u_ku_{k+1}<1
\]

for every positive integer \(n\). [2]

**Worked solution and marking scheme**

(a) Taking reciprocals,
\[
\frac1{u_{n+1}}=\frac1{u_n}+1.
\]

M1 — Linearizes the recurrence using reciprocals.

Hence
\[
\frac1{u_n}=\frac1t+n-1.
\]

A1 — Obtains the reciprocal sequence.

Therefore,
\[
\boxed{u_n=\frac{t}{1+(n-1)t}}.
\]

A1 — Obtains the explicit expression.

(b) From the recurrence,
\[
u_n-u_{n+1}
=\frac{u_n^2}{1+u_n}
=u_nu_{n+1}.
\]

M1 — Identifies the relationship between consecutive terms and their product.

Consequently,
\[
\sum_{k=1}^{n}u_ku_{k+1}
=\sum_{k=1}^{n}(u_k-u_{k+1})
=u_1-u_{n+1}.
\]

A1 — Evaluates the telescoping sum.

Substitution gives
\[
t-\frac{t}{1+nt}
=\boxed{\frac{nt^2}{1+nt}}.
\]

A1 — Obtains the required expression.

(c)
\[
R_n=
\frac{nt^2/(1+nt)}
{t^2/(1+nt)}.
\]

M1 — Substitutes the explicit expressions.
\[
\boxed{R_n=n}.
\]

All factors involving \(t\) cancel, and the denominator is nonzero because \(t>0\).

A1 — Obtains and explains the invariant.

(d) The required inequality is equivalent to
\[
nt(t-1)<1.
\]

M1 — Rearranges the inequality using the positive denominator.

If \(0<t\leq1\), its left-hand side is non-positive, so the inequality holds for every positive integer.

If \(t>1\), sufficiently large integers \(n\) violate the inequality.

Therefore,
\[
\boxed{0<t\leq1}.
\]

R1 — Establishes necessity and sufficiency, including \(t=1\).

Central solution idea: Transform a nonlinear recurrence into a linear reciprocal sequence and exploit an invariant involving products of consecutive terms.

### Q1.1.1 — Closing the gap on a telescoping series

Calculator: Not required for (a), (b). GDC permitted for (c). Total: 10 marks

Let u_k = 1/(k(k+1)(k+2)) for k ∈ ℤ⁺.

(a) Find the constant A such that u_k = A[ 1/(k(k+1)) − 1/((k+1)(k+2)) ]. [2]
(b) Hence show that S_n = Σₖ₌₁ⁿ u_k = 1/4 − 1/(2(n+1)(n+2)). [4]
(c) Find the least n for which 1/4 − S_n < 10⁻⁴. [4]

**Solution**
(a) 1/(k(k+1)) − 1/((k+1)(k+2)) = [(k+2) − k]/(k(k+1)(k+2)) = 2/(k(k+1)(k+2)) M1. So A = ½ A1.
(b) With f(k) = 1/(k(k+1)), S_n = ½Σ[f(k) − f(k+1)] M1. Consecutive terms cancel M1, leaving ½[f(1) − f(n+1)] = ½[½ − 1/((n+1)(n+2))] A1. This equals 1/4 − 1/(2(n+1)(n+2)) A1 (AG).
(c) 1/(2(n+1)(n+2)) < 10⁻⁴ M1, so (n+1)(n+2) > 5000 A1. Solve n² + 3n − 4998 > 0, with positive root ≈ 69.2 (or test values) M1. n = 69 gives 70×71 = 4970 < 5000, which fails. n = 70 gives 71×72 = 5112, which works. So n = 70 A1.

Central idea: decompose a triple-product term so consecutive pieces cancel, then use the closed form to solve a tolerance inequality.

### Q1.1.2 — An arithmetico-geometric sum

Calculator: Not required for (a), (c). GDC permitted for (b). Total: 11 marks

Let S_n = Σₖ₌₁ⁿ k·2ᵏ.

(a) By considering S_n − 2S_n, show that S_n = (n−1)2ⁿ⁺¹ + 2. [5]
(b) Find the least n such that S_n > 10⁶. [3]
(c) Hence find T_n = Σₖ₌₁ⁿ (2k−1)2ᵏ in terms of n. [3]

**Solution**
(a) 2S_n = Σₖ₌₁ⁿ k2ᵏ⁺¹ = Σₖ₌₂ⁿ⁺¹ (k−1)2ᵏ M1. Subtract, aligning powers of 2 M1: S_n − 2S_n = 2 + Σₖ₌₂ⁿ[k − (k−1)]2ᵏ − n2ⁿ⁺¹ = 2 + Σₖ₌₂ⁿ 2ᵏ − n2ⁿ⁺¹ A1. Then Σₖ₌₂ⁿ 2ᵏ = 2ⁿ⁺¹ − 4 M1. So −S_n = (1−n)2ⁿ⁺¹ − 2, giving S_n = (n−1)2ⁿ⁺¹ + 2 A1 (AG).
(b) Evaluate or tabulate S_n M1. S₁₅ = 14·2¹⁶ + 2 = 917 506 < 10⁶ A1. S₁₆ = 15·2¹⁷ + 2 = 1 966 082 > 10⁶, so n = 16 A1.
(c) T_n = 2S_n − Σ2ᵏ M1. Σₖ₌₁ⁿ 2ᵏ = 2ⁿ⁺¹ − 2 A1. T_n = 2(n−1)2ⁿ⁺¹ + 4 − 2ⁿ⁺¹ + 2 = (2n−3)2ⁿ⁺¹ + 6 A1. Check: n=2 gives 2 + 12 = 14 and (1)(8) + 6 = 14 ✓.

Central idea: multiply by the ratio and subtract to collapse k·2ᵏ into a geometric sum, then reuse the result for a related sum.

### Q1.1.3 — Recovering terms from partial sums and classifying

Calculator: Not allowed. Total: 12 marks

A sequence (u_n) has S_n = Σₖ₌₁ⁿ u_k = 3ⁿ + an + b for n ∈ ℤ⁺, where a, b ∈ ℝ.

(a) Show that u_n = 2·3ⁿ⁻¹ + a for n ≥ 2, and find u₁ in terms of a and b. [3]
(b) Show that (u_n) is not an arithmetic sequence for any a, b. [3]
(c) Find all values of a and b for which (u_n) is a geometric sequence. [6]

**Solution**
(a) u_n = S_n − S_{n−1} for n ≥ 2 M1. This gives 3ⁿ − 3ⁿ⁻¹ + a = 2·3ⁿ⁻¹ + a A1. Also u₁ = S₁ = 3 + a + b A1.
(b) u₂ = 6+a, u₃ = 18+a, u₄ = 54+a. Form differences M1: u₃−u₂ = 12 and u₄−u₃ = 36 A1. These differ for every a, b, so the sequence is never arithmetic R1.
(c) Geometric ⇒ u₃² = u₂u₄ M1: (18+a)² = (6+a)(54+a) A1. Expanding gives 324 + 36a + a² = 324 + 60a + a², so a = 0 A1. Then u_n = 2·3ⁿ⁻¹ for n ≥ 2 (ratio 3), so u₁ must equal u₂/3 = 2 M1. Hence 3 + b = 2 and b = −1 A1. Check: S_n = 3ⁿ − 1 gives u_n = 2·3ⁿ⁻¹ for all n ≥ 1, which is geometric, so the conditions are sufficient as well as necessary R1.

Central idea: use u_n = S_n − S_{n−1} (with u₁ treated separately) and test the arithmetic and geometric conditions on the recovered terms.

### Q1.1.4 — Alternating sum of squares

Calculator: Not allowed. Total: 12 marks

Let S_m = Σₖ₌₁ᵐ (−1)ᵏk².

(a) Show that S₂ₙ = n(2n+1). [4]
(b) Hence show that S₂ₙ₊₁ = −(n+1)(2n+1). [2]
(c) Deduce that S_m = (−1)ᵐ·m(m+1)/2 for all m ∈ ℤ⁺. [2]
(d) Determine whether there is a positive integer m with S_m = −1275. [4]

**Solution**
(a) Pair terms: S₂ₙ = Σⱼ₌₁ⁿ[(2j)² − (2j−1)²] M1. Each bracket equals 4j − 1 A1. Σⱼ₌₁ⁿ(4j−1) is an arithmetic series M1 with sum 2n(n+1) − n = 2n² + n = n(2n+1) A1.
(b) S₂ₙ₊₁ = S₂ₙ − (2n+1)² M1 = (2n+1)(n − 2n − 1) = −(n+1)(2n+1) A1.
(c) For m = 2n: n(2n+1) = m(m+1)/2 A1. For m = 2n+1: (n+1)(2n+1) = (m+1)m/2, with sign −1 A1.
(d) S_m > 0 for even m, so only odd m can work M1. Then m(m+1) = 2550 M1, so m = 50 A1. But 50 is even, so no such m exists R1.

Central idea: pair consecutive terms to turn an alternating sum into an arithmetic series, then use the parity of m to show a target value is unattainable.

### Q1.1.5 — A sequence built from repeated blocks

Calculator: Not required for (a), (b). GDC required for (c), (d). Total: 13 marks

Consider the sequence 1, 2, 2, 3, 3, 3, 4, 4, 4, 4, … in which each positive integer k appears exactly k times.

(a) Show that the last term equal to k is in position k(k+1)/2. [2]
(b) Find the 100th term. [3]
(c) Find the sum of the first 100 terms. [3]
(d) Find the least N such that the sum of the first N terms exceeds 10 000. [5]

**Solution**
(a) The position is 1 + 2 + … + k M1 = k(k+1)/2 A1.
(b) Need k(k−1)/2 < 100 ≤ k(k+1)/2 M1. T₁₃ = 91 and T₁₄ = 105 A1, so the 100th term is 14 A1.
(c) Terms 1–91 contribute Σₖ₌₁¹³ k² M1 = 819 A1. Terms 92–100 are nine 14s, giving 126. Total = 945 A1.
(d) The sum after complete block k is Σⱼ₌₁ᵏ j² M1. For k = 30 it is 9455 < 10 000, and for k = 31 it is 10 416 > 10 000 A1. Block 31 starts after position T₃₀ = 465. Need 9455 + 31m > 10 000 M1, so m > 17.6 and m = 18 (m = 17 gives 9982) A1. N = 465 + 18 = 483 A1.

Central idea: locate positions with triangular numbers and sum block-by-block, mixing a sum of squares with a partial block.

## 1.2 Arithmetic and geometric sequences and series (10 questions)

### AAHL-006 — Two possible geometric progressions

Subsection 1.2 · Calculator not permitted · 10 marks

**Question**

Three strictly increasing positive numbers \(x,y,z\) form an arithmetic sequence with sum \(24\).

When \(2\) is subtracted from \(y\) and \(12\) is added to \(z\), the resulting numbers
\[
x,\quad y-2,\quad z+12
\]

form a geometric sequence.

(a) Show that the common difference \(d\) of the original arithmetic sequence satisfies a quadratic equation. [4]

(b) Determine all possible original arithmetic sequences and the corresponding geometric common ratios. [4]

(c) Determine which resulting geometric sequence has the larger sum of its first six terms, without explicitly calculating both sums. [2]

**Worked solution and marking scheme**

(a) Since the original sequence has sum \(24\),
\[
3y=24\implies y=8.
\]

A1 — Obtains the middle term.

Write the arithmetic sequence as
\[
8-d,\quad 8,\quad 8+d,
\qquad 0<d<8.
\]

M1 — Parameterizes the sequence with its admissible domain.

The transformed sequence is
\[
8-d,\quad 6,\quad 20+d.
\]

For three consecutive geometric terms,
\[
6^2=(8-d)(20+d).
\]

M1 — Applies the geometric sequence condition.

Expanding,
\[
\boxed{d^2+12d-124=0}.
\]

A1 — Obtains the correct quadratic equation.

(b) Solving,
\[
d=-6\pm4\sqrt{10}.
\]

M1 — Solves the quadratic equation.

Since \(0<d<8\), only
\[
d=4\sqrt{10}-6
\]

is admissible.

R1 — Rejects the inadmissible root.

The unique original arithmetic sequence is
\[
\boxed{14-4\sqrt{10},\quad8,\quad2+4\sqrt{10}}.
\]

A1 — Obtains the original sequence.

The corresponding geometric common ratio is
\[
r=\frac6{14-4\sqrt{10}}
=\boxed{\frac{7+2\sqrt{10}}3}.
\]

A1 — Obtains the common ratio.

(c) The original conditions yield only one admissible geometric sequence.

R1 — Recognizes that a comparison between two admissible sequences is impossible.
\[
\boxed{\text{There is no second admissible sequence to compare.}}
\]

A1 — States the logically correct conclusion.

Central solution idea: Translate simultaneous arithmetic and geometric constraints into a quadratic equation and filter algebraic solutions using positivity and ordering.

### AAHL-007 — Competing infinite series

Subsection 1.2 · Calculator not permitted · 10 marks

**Question**

Two infinite geometric sequences have the same first term \(a>0\) and respective common ratios \(r\) and \(r^2\), where \(0<r<1\).

Let their infinite sums be \(S\) and \(T\), respectively.

It is given that
\[
S-T=12,\qquad S+T=60.
\]

(a) Determine \(a\) and \(r\). [5]

(b) Let \(S_n\) and \(T_n\) denote their respective partial sums. Show that
\[
12-(S_n-T_n)
=36r^n-24r^{2n}.
\]

[2]

(c) Determine the smallest positive integer \(n\) for which
\[
0<12-(S_n-T_n)<\frac12.
\]

Justify minimality using exact values. [3]

**Worked solution and marking scheme**

(a) Solving the simultaneous equations,
\[
S=36,\qquad T=24.
\]

A1 — Obtains both infinite sums.

Using the geometric series formula,
\[
\frac{a}{1-r}=36,\qquad
\frac{a}{1-r^2}=24.
\]

M1 — Establishes both geometric series equations.

Dividing,
\[
\frac{S}{T}
=\frac{1-r^2}{1-r}
=1+r.
\]

M1 — Eliminates the first term.

Thus
\[
1+r=\frac32
\implies\boxed{r=\frac12}.
\]

A1 — Obtains the common ratio.
\[
a=36(1-r)=\boxed{18}.
\]

A1 — Obtains the first term.

(b) The finite sums are
\[
S_n=36(1-r^n),\qquad
T_n=24(1-r^{2n}).
\]

M1 — Applies both finite geometric series formulas.

Therefore,
\[
S_n-T_n=12-36r^n+24r^{2n},
\]

giving
\[
\boxed{12-(S_n-T_n)=36r^n-24r^{2n}}.
\]

A1 — Obtains the required expression.

(c) Define
\[
E_n=36\left(\frac12\right)^n
-24\left(\frac14\right)^n.
\]

This is positive for all \(n\geq1\).

Furthermore,
\[
E_n-E_{n+1}
=18r^n(1-r^n)>0.
\]

R1 — Establishes that the positive error decreases strictly.

At \(n=6\),
\[
E_6=\frac{285}{512}>\frac12.
\]

A1 — Checks the lower boundary.

At \(n=7\),
\[
E_7=\frac{573}{2048}<\frac12.
\]

Therefore,
\[
\boxed{n=7}.
\]

A1 — Obtains the minimum admissible integer.

Central solution idea: Compare two linked infinite geometric series and analyze the difference between their finite truncation errors.

### AAHL-008 — A savings model with changing contributions

Subsection 1.2 · Calculator permitted · 11 marks

**Question**

An account initially contains €2,000 and earns interest at an effective annual rate of \(5\%\).

At the end of year \(k\), immediately after interest has been credited, an additional deposit of
\[
500+100(k-1)
\]

euros is made.

Let \(B_n\) denote the account balance immediately after the \(n\)th deposit.

(a) Express \(B_n\) using sigma notation. [2]

(b) By multiplying a suitable finite series by \(1.05\) and subtracting, derive a closed-form expression for \(B_n\). [5]

(c) Determine the first year at the end of which the balance exceeds €20,000. [2]

(d) At the end of that year, determine the percentage of the account balance attributable to interest rather than deposited capital. [2]

**Worked solution and marking scheme**

(a) The initial capital grows to
\[
2000(1.05)^n.
\]

A1 — Correctly compounds the initial balance.

Each deposit made at the end of year \(k\) earns interest for \(n-k\) years.

Hence
\[
\boxed{
B_n=2000(1.05)^n+
\sum_{k=1}^{n}(400+100k)(1.05)^{n-k}
}.
\]

A1 — Correctly models the accumulated deposits.

(b) Let \(q=1.05\) and
\[
D_n=\sum_{k=1}^{n}(400+100k)q^{n-k}.
\]

Then
\[
D_n=500q^{n-1}+600q^{n-2}
+\cdots+(400+100n).
\]

M1 — Isolates the arithmetic-geometric series.

Multiplying by \(q\),
\[
qD_n=500q^n+600q^{n-1}
+\cdots+(400+100n)q.
\]

Subtracting,
\[
(q-1)D_n
=500q^n+100\sum_{j=1}^{n-1}q^j
-(400+100n).
\]

M1 — Aligns and subtracts the two series.

A1 — Obtains the correct boundary terms and remaining geometric sum.

Since
\[
\sum_{j=1}^{n-1}q^j=\frac{q^n-q}{q-1},
\]

we obtain
\[
D_n=
\frac{500q^n+
100\frac{q^n-q}{q-1}
-400-100n}{q-1}.
\]

M1 — Evaluates the remaining geometric series.

Substituting \(q=1.05\) and simplifying,
\[
D_n=50000(1.05)^n-50000-2000n.
\]

Thus
\[
\boxed{B_n=52000(1.05)^n-50000-2000n}.
\]

A1 — Obtains the closed-form balance.

(c) Using a calculator,
\[
B_{14}\approx24955.60,
\]

but the first crossing must be found by checking earlier years.

In particular,
\[
B_{12}\approx19384.53,\qquad
B_{13}\approx22053.76.
\]

M1 — Tests consecutive integer values around the threshold.

Since the balance increases every year through positive interest and deposits,
\[
\boxed{n=13}.
\]

A1 — Identifies the first qualifying year.

(d) Total deposited capital is
\[
\begin{aligned}
C_{13}
&=2000+\frac{13}{2}[2(500)+12(100)]\\
&=16300.
\end{aligned}
\]

M1 — Calculates the total contributions using an arithmetic series.

The interest percentage is
\[
\frac{B_{13}-16300}{B_{13}}\times100
\approx\boxed{26.1\%}.
\]

A1 — Obtains the percentage attributable to interest.

Central solution idea: Combine arithmetic contributions with geometric compound growth and derive an arithmetic-geometric series formula through shifted subtraction.

### AAHL-009 — When geometric terms become arithmetic

Subsection 1.2 · Calculator not permitted · 9 marks

**Question**

Consider the geometric sequence
\[
u_n=ar^{n-1},
\]

where \(a>0\) and \(r>1\).

The terms \(u_1,u_3,u_4\), in that order, form an arithmetic sequence.

(a) Show that
\[
(r-1)(r^2-r-1)=0.
\]

Hence determine \(r\). [4]

(b) Show that
\[
u_{n+2}=u_{n+1}+u_n
\]

for every positive integer \(n\). [2]

(c) Without using the standard finite geometric series formula, show that
\[
\sum_{k=1}^{n}u_k=u_{n+2}-u_2.
\]

[2]

(d) Given that the sum of the first five terms is \(12+8\sqrt5\), determine \(a\). [1]

**Worked solution and marking scheme**

(a) The arithmetic sequence condition gives
\[
2u_3=u_1+u_4.
\]

M1 — Applies the arithmetic midpoint condition.

Substituting the geometric terms,
\[
2ar^2=a+ar^3.
\]

Since \(a>0\),
\[
r^3-2r^2+1=0.
\]

A1 — Obtains the cubic equation.

Factorizing,
\[
\boxed{(r-1)(r^2-r-1)=0}.
\]

M1 — Factorizes the cubic.

The possible roots are
\[
1,\quad\frac{1+\sqrt5}{2},\quad
\frac{1-\sqrt5}{2}.
\]

Since \(r>1\),
\[
\boxed{r=\frac{1+\sqrt5}{2}}.
\]

A1 — Selects the admissible root.

(b) From \(r^2-r-1=0\),
\[
r^2=r+1.
\]

Multiplying by \(ar^{n-1}\),
\[
ar^{n+1}=ar^n+ar^{n-1}.
\]

M1 — Connects the algebraic condition to the sequence.

Therefore,
\[
\boxed{u_{n+2}=u_{n+1}+u_n}.
\]

A1 — Establishes the recurrence.

(c) Rearranging,
\[
u_k=u_{k+2}-u_{k+1}.
\]

M1 — Expresses each term as a consecutive difference.

Summing,
\[
\sum_{k=1}^{n}u_k
=\sum_{k=1}^{n}(u_{k+2}-u_{k+1})
=\boxed{u_{n+2}-u_2}.
\]

A1 — Evaluates the sum.

(d) Using \(r^2=r+1\),
\[
r^6=8r+5.
\]

Thus
\[
u_7-u_2=a(r^6-r)=a(7r+5).
\]

Consequently,
\[
a=\frac{12+8\sqrt5}{7r+5}
=\boxed{\frac{24+16\sqrt5}{17+7\sqrt5}}.
\]

A1 — Obtains an exact value for \(a\).

Central solution idea: Impose an arithmetic relationship on nonconsecutive geometric terms to derive a special common ratio and an additive recurrence.

### AAHL-010 — Classifying a geometric series from its block sums

Subsection 1.2 · Calculator not permitted · 10 marks

**Question**

A real geometric sequence has nonzero first term \(a\) and nonzero common ratio \(r\).

Define
\[
P=u_1+u_2+u_3,\quad
Q=u_4+u_5+u_6,\quad
R=u_7+u_8+u_9.
\]

It is known that
\[
P+Q=28,\qquad Q+R=-\frac72.
\]

(a) Determine \(r\) and \(a\). [5]

(b) Determine whether the infinite series converges and, if so, calculate its sum. [2]

(c) Let \(S_n\) denote the sum of the first \(n\) terms. Find all positive integers \(n\) for which
\[
S_n>\frac{100}{3}.
\]

[3]

**Worked solution and marking scheme**

(a) The three blocks satisfy
\[
Q=r^3P,\qquad R=r^6P.
\]

M1 — Identifies the common ratio between consecutive block sums.

Consequently,
\[
Q+R=r^3(P+Q).
\]

M1 — Relates the two given sums.

Therefore,
\[
r^3=\frac{-7/2}{28}=-\frac18,
\]

giving
\[
\boxed{r=-\frac12}.
\]

A1 — Obtains the real common ratio.

Since
\[
P(1+r^3)=28,
\]

we have
\[
P=32.
\]

A1 — Obtains the first block sum.

But
\[
P=a(1+r+r^2)=\frac34a.
\]

Hence
\[
\boxed{a=\frac{128}{3}}.
\]

A1 — Obtains the first term.

(b) Since
\[
|r|=\frac12<1,
\]

the infinite series converges.

R1 — Applies the convergence criterion.

Its sum is
\[
S_\infty=\frac{a}{1-r}
=\boxed{\frac{256}{9}}.
\]

A1 — Obtains the infinite sum.

(c)
\[
S_n=\frac{256}{9}
\left[1-\left(-\frac12\right)^n\right].
\]

The required inequality becomes
\[
\left(-\frac12\right)^n<-\frac{11}{64}.
\]

M1 — Forms and simplifies the inequality.

Even values of \(n\) cannot satisfy it because the left-hand side is positive.

R1 — Eliminates all even indices.

For odd \(n\),
\[
2^{-n}>\frac{11}{64}.
\]

At \(n=1\), this holds; at \(n=3\),
\[
\frac18<\frac{11}{64}.
\]

All subsequent odd indices also fail.
\[
\boxed{n=1}.
\]

A1 — Identifies the complete solution set.

Central solution idea: Treat equal-length blocks of a geometric sequence as a new geometric progression, recover a negative common ratio, and analyze alternating partial sums.

### Q1.2.1 — An arithmetic sequence feeding a geometric one

Calculator: Not required for (a), (b). GDC permitted for (c). Total: 13 marks

(u_n) is arithmetic with common difference d ≠ 0. The terms u₂, u₅, u₁₁ are consecutive terms of a geometric sequence.

(a) Show that u₁ = 2d and find the common ratio of the geometric sequence. [5]
(b) Given S₂₀ = 1150, find u₁ and d. [3]
(c) A geometric sequence (G_k) has G₁ = u₂ and the common ratio found in (a). Find the least k such that G_k > S₁₀₀ of the arithmetic sequence. [5]

**Solution**
(a) (u₁+4d)² = (u₁+d)(u₁+10d) M1. Expanding gives u₁² + 8u₁d + 16d² = u₁² + 11u₁d + 10d² A1, so 6d² = 3u₁d. Since d ≠ 0, u₁ = 2d A1. Then u₂ = 3d and u₅ = 6d M1, so r = 2 A1.
(b) S₂₀ = 10(2u₁ + 19d) = 10(23d) = 230d M1. 230d = 1150 gives d = 5 A1 and u₁ = 10 A1.
(c) u_n = 5n + 5 and S₁₀₀ = 50(20 + 99·5) = 25 750 M1 A1. G_k = 15·2ᵏ⁻¹, and need 15·2ᵏ⁻¹ > 25 750 M1, so 2ᵏ⁻¹ > 1716.7 A1. 2¹⁰ = 1024 fails and 2¹¹ = 2048 works, so k = 12 A1.

Central idea: impose a geometric-mean condition on three terms of an arithmetic sequence to get a ratio relation, then compare growth of the geometric terms against an arithmetic series sum.

### Q1.2.2 — Convergence of a geometric series with parameter

Calculator: Not allowed. Total: 14 marks

For x ≠ −1, consider the series Σₙ₌₀^∞ rⁿ with r = (x−3)/(x+1).

(a) Find the set of x for which the series converges. [5]
(b) For these x, show that the sum is (x+1)/4. [2]
(c) Find, in terms of x, the sum of the series formed by squaring each term. [3]
(d) Find the value of x for which the sum of the squared series equals twice the sum of the original series. [4]

**Solution**
(a) Need |r| < 1, i.e. |x−3| < |x+1| M1. Both sides are non-negative, so squaring preserves the inequality R1. (x−3)² < (x+1)² M1 gives 9 − 6x < 1 + 2x A1, so x > 1 A1.
(b) 1 − r = [(x+1) − (x−3)]/(x+1) = 4/(x+1) M1, so the sum is 1/(1−r) = (x+1)/4 A1.
(c) The squared series has ratio r² M1. 1 − r² = [(x+1)² − (x−3)²]/(x+1)² = 8(x−1)/(x+1)² M1. The sum is (x+1)²/(8(x−1)) A1.
(d) (x+1)²/(8(x−1)) = (x+1)/2 M1. Dividing by x+1 ≠ 0 gives x+1 = 4(x−1) A1, so x = 5/3 A1. This lies in x > 1, so it is valid R1. Check: r = −1/2, the sum is 2/3, and the squared-series sum is 4/3 ✓.

Central idea: turn |r| < 1 into a condition on a parameter, then compare two related infinite sums and check the solution is in the convergence region.

### Q1.2.3 — Loan repayment as a geometric series

Calculator: GDC required for (b), (c). Total: 14 marks

A loan of $200 000 is repaid by monthly payments of $P. Interest of 0.5% of the outstanding balance is added at the end of each month, then the payment P is made immediately. Let B_n be the balance after the nth payment.

(a) Show that B_n = (200 000 − 200P)(1.005)ⁿ + 200P. [4]
(b) Find P, to the nearest cent, so that the loan is cleared after exactly 240 payments. [3]
(c) If P = 1500, find the least number of payments after which the balance is no longer positive. [4]
(d) Show that if 0 < P ≤ 1000 the balance never reaches zero. [3]

**Solution**
(a) B_n = 1.005B_{n−1} − P M1. Unrolling gives B_n = 200 000(1.005)ⁿ − P(1 + 1.005 + … + 1.005ⁿ⁻¹) M1. The geometric sum is (1.005ⁿ − 1)/0.005 A1. So B_n = 200 000·1.005ⁿ − 200P(1.005ⁿ − 1) = (200 000 − 200P)1.005ⁿ + 200P A1 (AG).
(b) B₂₄₀ = 0 gives P = 1000r/(r−1) with r = 1.005²⁴⁰ M1. r ≈ 3.3102 A1, so P ≈ $1432.86 A1.
(c) B_n = −100 000·1.005ⁿ + 300 000 ≤ 0 M1, so 1.005ⁿ ≥ 3 A1. n ≥ ln 3/ln 1.005 M1 ≈ 220.28, so n = 221 A1.
(d) B_n = 200(1000 − P)1.005ⁿ + 200P M1. For P ≤ 1000, 200(1000 − P) ≥ 0 A1. For P > 0, 200P > 0, so B_n > 0 for all n R1.

Central idea: model a repayment schedule as a geometric series with a recurrence, then use the closed form to solve for a payment, a time, and a no-clearing condition.

### Q1.2.4 — Equal partial sums in an arithmetic sequence

Calculator: Not allowed. Total: 14 marks

An arithmetic sequence has first term a and common difference d. Let S_k be the sum of its first k terms.

(a) Prove that if S_m = S_n for positive integers m ≠ n, then S_{m+n} = 0. [5]
(b) For an arithmetic sequence with u₁ = 50 and S₇ = S₁₉, find d. [2]
(c) For the sequence in (b), find the greatest value of S_n and the value of n at which it occurs. [5]
(d) Show by example that the condition m ≠ n in (a) is necessary. [2]

**Solution**
(a) S_k = (k/2)(2a + (k−1)d), so m[2a + (m−1)d] = n[2a + (n−1)d] M1 A1. Rearranging gives (m−n)[2a + (m+n−1)d] = 0 M1. Since m ≠ n, 2a + (m+n−1)d = 0 R1. So S_{m+n} = ((m+n)/2)(2a + (m+n−1)d) = 0 A1.
(b) By (a), S₂₆ = 0, so 2a + 25d = 0 M1. With a = 50, d = −4 A1.
(c) u_n = 54 − 4n M1. u₁₃ = 2 > 0 and u₁₄ = −2 < 0 A1. The sum increases while terms are positive, so the maximum is at n = 13 R1. S₁₃ = (13/2)(100 − 48) M1 = 338 A1.
(d) Take a = d = 1, m = n = 1. Then S_m = S_n trivially A1, but S₂ = 3 ≠ 0 R1.

Central idea: prove a general property of arithmetic partial sums by factorising a difference, then apply it to locate a maximum.

### Q1.2.5 — A bouncing ball: distance and time

Calculator: Not required for (a). GDC permitted for (b), (c). Total: 14 marks

A ball is dropped from 10 m onto a horizontal floor. After each bounce it rises to 60% of its previous height. Ignore all other effects. The time to fall h metres from rest is √(2h/9.8) seconds.

(a) Find the total distance travelled by the ball. [4]
(b) Find the number of the first bounce after which the rebound height is below 1 cm. [4]
(c) Show that the total time until the ball comes to rest is (10/7)·(1+√0.6)/(1−√0.6) seconds, and evaluate this to 3 s.f. [6]

**Solution**
(a) Distance = 10 + 2Σₖ₌₁^∞ 10(0.6)ᵏ M1. Since |0.6| < 1 the series converges R1. Σ = 6/(1 − 0.6) = 15 A1. Total = 10 + 30 = 40 m A1.
(b) 10(0.6)ⁿ < 0.01 M1, so 0.6ⁿ < 0.001. Take logs and reverse the inequality because ln 0.6 < 0 M1: n > ln 0.001/ln 0.6 ≈ 13.52 A1. So n = 14 A1 (0.6¹³ ≈ 0.00131, 0.6¹⁴ ≈ 0.00078).
(c) First fall: t₀ = √(20/9.8) = 10/7 M1 A1. The kth rebound has height 10(0.6)ᵏ, so up-and-down takes 2t₀(√0.6)ᵏ M1. Total T = t₀[1 + 2Σₖ₌₁^∞ (√0.6)ᵏ], with ratio √0.6 < 1 M1. With s = √0.6: 1 + 2s/(1−s) = (1+s)/(1−s), so T = (10/7)(1+√0.6)/(1−√0.6) A1 (AG). Numerically, T ≈ 11.2 s A1.

Central idea: the heights form one geometric series (ratio 0.6) and the times form another with ratio √0.6.

## 1.3 Proof (10 questions)

### AAHL-011 — Divisibility with a strengthening hypothesis

Subsection 1.3 · Calculator not permitted · 10 marks

**Question**

For every positive integer \(n\), define
\[
A_n=7^{2n}-1-48n.
\]

(a) Prove by mathematical induction that \(A_n\) is divisible by \(2304\) for every positive integer \(n\). [6]

(b) Determine all positive integers \(n\) for which \(A_n\) is divisible by \(4608\). Prove that your classification is complete. [4]

**Worked solution and marking scheme**

(a) Base case: When \(n=1\),
\[
A_1=49-1-48=0.
\]

Since \(0=2304(0)\), the statement holds.

A1 — Verifies the base case.

Inductive hypothesis: Assume that for some positive integer \(k\),
\[
A_k=2304m,\qquad m\in\mathbb Z.
\]

R1 — States the inductive hypothesis correctly.

Consider
\[
A_{k+1}=49\cdot7^{2k}-1-48(k+1).
\]

M1 — Constructs the expression for the next case.

From the definition,
\[
7^{2k}=A_k+1+48k.
\]

Substitution gives
\[
\begin{aligned}
A_{k+1}
&=49(A_k+1+48k)-1-48k-48\\
&=49A_k+2304k.
\end{aligned}
\]

A1 — Derives the recurrence correctly.

Using the inductive hypothesis,
\[
A_{k+1}=2304(49m+k).
\]

A1 — Demonstrates the required divisibility.

Since \(49m+k\) is an integer, the statement holds for \(k+1\). Therefore, by mathematical induction,
\[
\boxed{2304\mid A_n\quad\text{for all }n\geq1}.
\]

R1 — Completes the inductive argument.

(b) Define the integer sequence
\[
B_n=\frac{A_n}{2304}.
\]

Then
\[
B_1=0,\qquad B_{n+1}=49B_n+n.
\]

M1 — Introduces the integer quotient sequence.

Since \(49\) is odd, \(B_{n+1}\) and \(B_n+n\) have the same parity.

Consequently, \(B_n\) has the same parity as
\[
1+2+\cdots+(n-1)=\frac{n(n-1)}2.
\]

R1 — Establishes the parity relationship.

Now \(4608\mid A_n\) precisely when \(B_n\) is even, which is equivalent to
\[
4\mid n(n-1).
\]

M1 — Converts the stronger divisibility condition.

Of two consecutive integers, exactly one is even. Their product is divisible by \(4\) precisely when that even integer is a multiple of \(4\).

Therefore,
\[
\boxed{n=4j\text{ or }n=4j+1},
\]

where \(j\) is an integer and \(n>0\).

R1 — Provides a necessary and sufficient classification.

Central solution idea: Prove a divisibility invariant by induction, then strengthen it by analyzing the parity of the resulting integer quotient.

### AAHL-012 — A universal inequality and its sharp constant

Subsection 1.3 · Calculator not permitted · 10 marks

**Question**

Let \(a,b,c\) be positive real numbers.

(a) Prove that
\[
\frac{a^2}{b}+\frac{b^2}{c}+\frac{c^2}{a}
\geq a+b+c.
\]

State the necessary and sufficient condition for equality. [4]

(b) Let \(\lambda\) be a real constant. Determine the largest possible value of \(\lambda\) for which
\[
\frac{a^2}{b}+\frac{b^2}{c}+\frac{c^2}{a}
\geq
\lambda(a+b+c)
+\frac{(a-b)^2}{b}
\]

holds for every choice of positive \(a,b,c\). [4]

(c) For the optimal value of \(\lambda\), determine all equality cases. [2]

**Worked solution and marking scheme**

(a) Consider the expression
\[
\frac{(a-b)^2}{b}
+\frac{(b-c)^2}{c}
+\frac{(c-a)^2}{a}.
\]

M1 — Constructs a sum of non-negative quantities.

Expanding,
\[
\begin{aligned}
&\frac{(a-b)^2}{b}
+\frac{(b-c)^2}{c}
+\frac{(c-a)^2}{a}\\
&=\frac{a^2}{b}+\frac{b^2}{c}
+\frac{c^2}{a}-(a+b+c).
\end{aligned}
\]

A1 — Establishes the algebraic identity.

All denominators are positive, and each squared numerator is non-negative. Hence
\[
\boxed{\frac{a^2}{b}+\frac{b^2}{c}
+\frac{c^2}{a}\geq a+b+c}.
\]

R1 — Establishes the inequality directly.

Equality holds if and only if every squared numerator is zero, giving
\[
\boxed{a=b=c}.
\]

R1 — Establishes the complete equality condition.

(b) Using the identity from part (a),
\[
\begin{aligned}
&\frac{a^2}{b}+\frac{b^2}{c}
+\frac{c^2}{a}-\frac{(a-b)^2}{b}\\
&=a+b+c+\frac{(b-c)^2}{c}
+\frac{(c-a)^2}{a}.
\end{aligned}
\]

M1 — Rearranges the strengthened inequality.

The last two terms are non-negative, so \(\lambda=1\) satisfies the inequality universally.

R1 — Proves that \(\lambda=1\) is sufficient.

To establish an upper bound, choose \(a=b=c=t>0\). The proposed inequality reduces to
\[
3t\geq3\lambda t.
\]

M1 — Constructs a suitable equality example.

Therefore, \(\lambda\leq1\). Since \(\lambda=1\) is attainable,
\[
\boxed{\lambda_{\max}=1}.
\]

R1 — Proves optimality.

(c) At \(\lambda=1\), equality requires
\[
\frac{(b-c)^2}{c}+\frac{(c-a)^2}{a}=0.
\]

M1 — Identifies the equality condition.

Both terms are non-negative, so
\[
b=c,\qquad c=a.
\]

Thus the complete set of equality cases is
\[
\boxed{a=b=c=t,\quad t>0}.
\]

R1 — Establishes necessity and sufficiency.

Central solution idea: Construct a sum-of-squares certificate for a universal inequality and use an equality example to prove that a constant is optimal.

### AAHL-013 — Irrationality and proof by contradiction

Subsection 1.3 · Calculator not permitted · 10 marks

**Question**

Let
\[
x=\sqrt2+\sqrt3.
\]

You may assume that \(\sqrt2,\sqrt3,\sqrt6\) are irrational.

(a) Show that
\[
x^4-10x^2+1=0.
\]

[3]

(b) Prove by contradiction that \(x\) is irrational. [3]

(c) Determine all rational numbers \(p,q\) such that
\[
px+\frac{q}{x}
\]

is rational. Justify your answer. [4]

**Worked solution and marking scheme**

(a) Squaring,
\[
x^2=5+2\sqrt6.
\]

A1 — Obtains the correct expression for \(x^2\).

Therefore,
\[
(x^2-5)^2=24.
\]

M1 — Eliminates the irrational radical.

Expanding and simplifying,
\[
\boxed{x^4-10x^2+1=0}.
\]

A1 — Obtains the required polynomial equation.

(b) Suppose, for contradiction, that \(x\) is rational.

R1 — States the contradictory assumption.

Then \(x^2\) is rational. From part (a),
\[
\sqrt6=\frac{x^2-5}{2}.
\]

M1 — Expresses a known irrational number in terms of the assumed rational number.

This would imply that \(\sqrt6\) is rational, contradicting the given fact.

Therefore,
\[
\boxed{x\text{ is irrational}}.
\]

R1 — Identifies the contradiction and completes the proof.

(c) Since
\[
(\sqrt3+\sqrt2)(\sqrt3-\sqrt2)=1,
\]

we have
\[
\frac1x=\sqrt3-\sqrt2.
\]

A1 — Obtains the reciprocal.

Consequently,
\[
px+\frac qx
=(p-q)\sqrt2+(p+q)\sqrt3.
\]

M1 — Expresses the combination using the two radicals.

Suppose this expression equals a rational number \(s\). Squaring gives
\[
s^2=2(p-q)^2+3(p+q)^2
+2(p-q)(p+q)\sqrt6.
\]

Since all terms except the possible \(\sqrt6\) term are rational,
\[
(p-q)(p+q)=0.
\]

R1 — Uses the irrationality of \(\sqrt6\) to eliminate mixed nonzero coefficients.

If \(p=q\), the original expression becomes \(2p\sqrt3\), which is rational only when \(p=0\).

If \(p=-q\), it becomes \(2p\sqrt2\), which is rational only when \(p=0\).

Conversely, \(p=q=0\) gives the rational value \(0\).

Hence
\[
\boxed{p=q=0}.
\]

R1 — Completes both cases and establishes sufficiency.

Central solution idea: Use contradiction and the independence of irrational radicals to classify all rational linear combinations of a surd and its reciprocal.

### AAHL-014 — Repairing a false converse

Subsection 1.3 · Calculator not permitted · 10 marks

**Question**

A student makes the following conjecture:
For integers \(a,b\), if \(a^2+b^2\) is divisible by \(5\), then both \(a\) and \(b\) are divisible by \(5\).

(a) Disprove the conjecture using a counterexample in which both integers are positive. [2]

(b) Prove that
\[
5\mid(a^2+b^2)
\]

if and only if at least one of the following holds:
\[
5\mid(a-2b)
\quad\text{or}\quad
5\mid(a+2b).
\]

[4]

(c) Hence prove that if \(a^2+b^2\) and \(a^2+4b^2\) are both divisible by \(5\), then \(a\) and \(b\) are both divisible by \(5\). [4]

You may use the fact that if a prime divides a product of two integers, it divides at least one of those integers.

**Worked solution and marking scheme**

(a) Choose
\[
a=1,\qquad b=2.
\]

A1 — Provides a valid candidate counterexample.

Then
\[
a^2+b^2=1+4=5,
\]

which is divisible by \(5\), although neither \(a\) nor \(b\) is divisible by \(5\).

R1 — Explains why the example disproves the universal claim.

(b) Observe that
\[
(a-2b)(a+2b)
=a^2-4b^2
=(a^2+b^2)-5b^2.
\]

M1 — Constructs the relevant factorization.

Therefore,
\[
5\mid(a^2+b^2)
\iff5\mid(a-2b)(a+2b).
\]

R1 — Establishes equivalence using a multiple of \(5\).

Since \(5\) is prime, divisibility of the product implies
\[
5\mid(a-2b)
\quad\text{or}\quad
5\mid(a+2b).
\]

R1 — Proves the forward implication.

Conversely, if either factor is divisible by \(5\), their product is divisible by \(5\). Adding \(5b^2\) establishes that \(a^2+b^2\) is divisible by \(5\).

R1 — Proves the reverse implication.

(c) Suppose that
\[
5\mid(a^2+b^2),\qquad
5\mid(a^2+4b^2).
\]

Taking their difference,
\[
5\mid3b^2.
\]

M1 — Eliminates \(a^2\).

Since \(5\) is prime and does not divide \(3\),
\[
5\mid b^2.
\]

R1 — Applies the prime divisor property.

Applying the property again,
\[
5\mid b.
\]

R1 — Establishes divisibility of \(b\).

Since \(5\mid b^2\) and \(5\mid(a^2+b^2)\), it follows that \(5\mid a^2\), and hence \(5\mid a\).
\[
\boxed{5\mid a\text{ and }5\mid b}.
\]

R1 — Establishes the complete conclusion.

Central solution idea: Disprove a universal claim, construct a correct biconditional through factorization, and establish a stronger theorem using an additional hypothesis.

### AAHL-015 — Proving the existence of an irrational root

Subsection 1.3 · Calculator not permitted · 11 marks

**Question**

For a positive integer \(m\), define
\[
f_m(x)=x^3+x-m.
\]

(a) Prove that \(f_m(x)=0\) has at most one real solution. Your proof must not use differentiation. [3]

(b) Prove that \(f_m(x)=0\) has a positive real solution. [2]

(c) Suppose that this solution is rational. By expressing it as a fraction in lowest terms, prove that it must be an integer. [3]

(d) Hence prove that, for every integer \(m\) satisfying
\[
30<m<68,
\]

the equation \(f_m(x)=0\) has exactly one real solution and that this solution is irrational. [3]

You may use the continuity of polynomial functions and the prime divisor property.

**Worked solution and marking scheme**

(a) Suppose \(u\) and \(v\) are two distinct real solutions.

Then
\[
u^3+u=m,\qquad v^3+v=m.
\]

Subtracting,
\[
u^3-v^3+u-v=0.
\]

M1 — Assumes two solutions and subtracts their equations.

Factorizing,
\[
(u-v)(u^2+uv+v^2+1)=0.
\]

A1 — Obtains the correct factorization.

However,
\[
u^2+uv+v^2+1
=\left(u+\frac v2\right)^2
+\frac34v^2+1>0.
\]

Therefore \(u-v=0\), contradicting the assumption that the solutions are distinct.
\[
\boxed{\text{There is at most one real solution.}}
\]

R1 — Establishes the contradiction and uniqueness.

(b) Since \(m>0\),
\[
f_m(0)=-m<0
\]

and
\[
f_m(m)=m^3>0.
\]

A1 — Identifies opposite signs at two endpoints.

As \(f_m\) is continuous, it must have a zero in \((0,m)\).

R1 — Justifies the existence of a positive real solution.

(c) Suppose the root is rational and write
\[
x=\frac pq,
\]

where \(p,q\) are coprime integers and \(q>0\).

Substitution gives
\[
p^3+pq^2=mq^3.
\]

M1 — Substitutes a fraction in lowest terms and clears denominators.

Rearranging,
\[
p^3=q^2(mq-p).
\]

Hence \(q\mid p^3\).

A1 — Obtains the necessary divisibility condition.

If \(q>1\), it has a prime divisor. That prime must divide \(p^3\), and hence \(p\), contradicting the assumption that \(p,q\) are coprime.

Therefore,
\[
q=1,
\]

so
\[
\boxed{x\in\mathbb Z}.
\]

R1 — Establishes that every rational root must be an integer.

(d) For \(30<m<68\),
\[
f_m(3)=30-m<0
\]

and
\[
f_m(4)=68-m>0.
\]

A1 — Establishes the correct strict endpoint inequalities.

By continuity, a root exists in \((3,4)\), and by part (a), it is the unique real root.

R1 — Establishes existence, location and uniqueness.

There is no integer strictly between \(3\) and \(4\). By part (c), the root therefore cannot be rational.
\[
\boxed{\text{Exactly one real root exists, and it is irrational.}}
\]

R1 — Completes the irrationality proof.

Central solution idea: Combine algebraic uniqueness, existence by continuity, and a lowest-terms divisibility argument to prove that a family of equations has irrational roots.

### Q1.3.1 — Pythagorean triples modulo small numbers

Calculator: Not allowed. Total: 11 marks

Let a, b, c be positive integers with a² + b² = c².

(a) Prove that at least one of a, b is even. [4]
(b) Prove that at least one of a, b is divisible by 3. [3]
(c) Deduce that 6 divides ab. [2]
(d) Disprove: "5 divides ab for every such triple." [2]

**Solution**
(a) Suppose a, b both odd M1. Odd squares are ≡ 1 (mod 4), since (2k+1)² = 4k(k+1) + 1, so a² + b² ≡ 2 (mod 4) A1. But c² ≡ 0 or 1 (mod 4) M1. Contradiction R1.
(b) Suppose neither is divisible by 3. Then a², b² ≡ 1 (mod 3), as (3k±1)² ≡ 1 M1, so c² ≡ 2 (mod 3) A1. Squares are ≡ 0 or 1 (mod 3), a contradiction R1.
(c) 2 | ab by (a) and 3 | ab by (b) A1. Since gcd(2,3) = 1, 6 | ab R1.
(d) (3, 4, 5) satisfies 9 + 16 = 25 A1, but ab = 12 is not divisible by 5 R1.

Central idea: use residues of squares modulo 4 and 3 to force divisibility by contradiction, then refute an over-strong claim with a counterexample.

### Q1.3.2 — Irrational logarithms and an irrational power

Calculator: Not allowed. You may use that √2 is irrational. Total: 11 marks

(a) Prove that log₂3 is irrational. [4]
(b) Hence give irrational numbers x, y such that xʸ = 3, justifying your answer. [4]
(c) Determine whether log₄8 is irrational, and explain why the argument in (a) does not apply. [3]

**Solution**
(a) Suppose log₂3 = p/q with p, q ∈ ℤ⁺ (positive since log₂3 > 0) M1. Then 2ᵖ = 3^q A1. The left side is even and the right side is odd M1, a contradiction R1.
(b) Take x = √2 and y = 2log₂3 A1. If y were rational, log₂3 = y/2 would be rational, contradicting (a) R1. xʸ = 2^{(1/2)(2log₂3)} M1 = 2^{log₂3} = 3 A1.
(c) log₄8 = 3/2 because 4^{3/2} = 8 M1. This is rational A1. Writing it as p/q gives 2^{2p} = 2^{3q}, which has no parity contradiction (p = 3, q = 2 works) R1.

Central idea: contradiction via parity of 2ᵖ = 3^q, then reusing the result to build an explicit irrational power, with a boundary case where the parity argument fails.

### Q1.3.3 — Prove or disprove: four statements

Calculator: Not allowed. You may use that √2 is irrational. Total: 11 marks

For each statement, decide whether it is true or false, and either prove it or give a counterexample.

(A) For every positive integer n, 6 divides n³ + 5n. [3]
(B) For every positive integer n, n² + n + 11 is prime. [2]
(C) If x, y > 0 and x + y = 1, then 1/x + 1/y ≥ 4. Also state when equality holds. [4]
(D) If a and b are irrational, then ab is irrational. [2]

**Solution**
(A) True. n³ + 5n = (n−1)n(n+1) + 6n M1. Among three consecutive integers one is a multiple of 3 and at least one is even R1. So the product is divisible by 6, and so is 6n A1.
(B) False. For n = 10, 100 + 10 + 11 = 121 A1 = 11², which is not prime R1.
(C) True. 1/x + 1/y = (x+y)/(xy) = 1/(x(1−x)) M1. x(1−x) = 1/4 − (x−½)² M1, so 0 < x(1−x) ≤ 1/4 R1. Hence 1/x + 1/y ≥ 4, with equality iff x = y = ½ A1.
(D) False. a = b = √2 A1 gives ab = 2, which is rational R1.

Central idea: choose the right method per statement (factor and argue divisibility, counterexample, complete the square, counterexample), with a classification task.

### Q1.3.4 — Induction on higher derivatives

Calculator: Not allowed. Total: 11 marks

Let f(x) = x e²ˣ.

(a) Prove by induction that f⁽ⁿ⁾(x) = 2ⁿ⁻¹(2x + n)e²ˣ for all n ∈ ℤ⁺. [6]
(b) Hence show that, for each n, f⁽ⁿ⁾ has exactly one stationary point, show that it is a minimum, and find the minimum value in terms of n. [5]

**Solution**
(a) n = 1: f′(x) = e²ˣ + 2xe²ˣ by the product rule M1 = (2x + 1)e²ˣ, matching 2⁰(2x+1)e²ˣ A1. Assume true for n = k M1. Differentiating, f⁽ᵏ⁺¹⁾ = 2ᵏ⁻¹[2 + 2(2x+k)]e²ˣ M1 = 2ᵏ(2x + k + 1)e²ˣ A1. True for n = 1, and true for n = k ⇒ true for n = k+1, so true for all n ∈ ℤ⁺ R1.
(b) Stationary points of f⁽ⁿ⁾ are zeros of f⁽ⁿ⁺¹⁾(x) = 2ⁿ(2x + n + 1)e²ˣ M1. Since 2ⁿ > 0 and e²ˣ > 0, the only zero is x = −(n+1)/2 A1. f⁽ⁿ⁺²⁾(x) = 2ⁿ⁺¹(2x + n + 2)e²ˣ M1, which at this x equals 2ⁿ⁺¹e^{−(n+1)} > 0, so it is a minimum A1. The minimum value is 2ⁿ⁻¹(−(n+1) + n)e^{−(n+1)} = −2ⁿ⁻¹e^{−(n+1)} A1. Check: n = 1 gives −e⁻² ✓.

Central idea: induct on the order of derivative with the product rule, then reuse the proven formula for a family of optimisation problems.

### Q1.3.5 — Induction for a harmonic lower bound

Calculator: Not allowed. Total: 13 marks

Let H_N = Σₖ₌₁ᴺ 1/k.

(a) Prove by induction that H_{2ⁿ} ≥ 1 + n/2 for all integers n ≥ 0. [5]
(b) Hence show that for every real M there is an N with H_N > M. [3]
(c) Use (a) to find a value of N such that H_N ≥ 10. [2]
(d) Show that equality holds in (a) only for n = 0 and n = 1. [3]

**Solution**
(a) n = 0: H₁ = 1 = 1 + 0 A1. Assume true for n = m, and write H_{2^{m+1}} = H_{2^m} + Σ_{k=2^m+1}^{2^{m+1}} 1/k M1. The second sum has 2ᵐ terms, each ≥ 1/2^{m+1} M1, so it is ≥ 1/2 A1. Then H_{2^{m+1}} ≥ 1 + (m+1)/2. True for n = 0, and true for n = m ⇒ true for n = m+1, so true for all n ≥ 0 R1.
(b) Choose an integer n > 2(M−1) M1 and N = 2ⁿ A1. Then H_N ≥ 1 + n/2 > M R1.
(c) 1 + n/2 ≥ 10 gives n = 18 M1, so N = 2¹⁸ = 262 144 A1.
(d) H₁ = 1 and H₂ = 3/2 give equality for n = 0, 1 A1. For m ≥ 1 the block has at least two terms, and all but the last exceed 1/2^{m+1} strictly M1. So each step is strict, and the inequality is strict for n ≥ 2 R1. Check: H₄ = 25/12 > 2 ✓.

Central idea: induct on 2ⁿ by grouping each doubling block of terms and bounding it, then extract unboundedness and the equality cases.

