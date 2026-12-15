# Applications: Markov chains

When we repeat the same map over and over, not everything scatters: the system often settles. That is the basis of a {{markovChain}}, the simplest real application of eigenvalues.

- See a state described by a vector (a proportion or a probability).
- See a transition matrix advance the state at every step.
- Discover that settling means $A v = v$, that is $\lambda = 1$.

> [!GRAPHICS]
> **For graphics.** Markov chains are repeated state transitions; path tracing is a Markov chain over rays, and sampling is ch23.

## The repeated process
<!-- scene: markov -->
<!-- scene-alt: The line x + y = 1 with the initial state (1, 0). Repeated multiplication by the transition matrix makes a point move and approach the marked steady state, labelled with the step count A^n v. -->

Start with the state $v = \begin{pmatrix} 1 \\ 0 \end{pmatrix}$ (everything in the first state) and multiply by the {{transitionMatrix}} $A$ at each step:

$$
v \xrightarrow{A} Av \xrightarrow{A} A^2v \xrightarrow{A} \cdots
$$

The columns of $A$ are distributions: each sums to 1, so mass neither disappears nor grows. In the figure the points jump along the line $x + y = 1$ and circle toward a fixed point.

<!-- check: question -->
What is the sum of each column of a transition matrix?

- [x] 1
- [ ] 0
- [ ] It depends on the state
- [ ] The number of rows

> [!NOTE]
> A column is the next state distribution: the probabilities of one distribution add up to 1.

> [!TIP]
> A column says where all the mass goes: if it is a probability distribution, what do its probabilities add to? Don't confuse it with a row.

## Try it yourself
<!-- scene: markov2 -->
<!-- scene-alt: The line x + y = 1 with sliders changing two probabilities in the transition matrix. Six successive steps are drawn, heading toward a steady state that itself changes with the two probabilities. -->

Change the probabilities $a$ and $b$ and watch where the chain settles. The fixed point changes with the matrix, but the iteration always reaches it.

<!-- check: question -->
Which equation does a steady state $v$ satisfy?

- [x] $A v = v$
- [ ] $A v = 0$
- [ ] $A v = 2v$
- [ ] $v = 0$

> [!NOTE]
> Settling means the next step changes nothing: $A v = v$, so $v$ is an eigenvector with eigenvalue 1.

> [!TIP]
> Settling means the state does not change after a step, not that it disappears. Write down what “the same state” means after multiplying by $A$.

## The steady state
<!-- scene: markov -->
<!-- scene-alt: The line x + y = 1 with the initial state (1, 0), a moving point approaching the marked steady state as powers of the transition matrix are applied, labelled A^n v. -->

So the steady state is an {{eigenvector}} of eigenvalue $1$. That explains why probability chains neither explode nor die out: there is no stretching in the steady direction, and the value 1 preserves mass.

If the other eigenvalues are smaller than 1 in absolute value, their components fade and are forgotten, leaving only the eigen-direction for 1.

> [!WARNING]
> Common misconception: a Markov chain does not always settle. The swap matrix $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ cycles forever, and the fixed points can form a whole line. The eigenvalue-1 direction exists, but convergence needs the other eigenvalues to be smaller than 1 in absolute value.

> [!THINK]
> Why does the chain forget where it started after many steps?

<!-- check: question -->
Why does the component belonging to the eigenvalue $0.5$ fade under iteration?

- [x] Because $0.5^n \to 0$
- [ ] Because it becomes negative
- [ ] Because the matrix changes
- [ ] It does not fade

> [!NOTE]
> Each step multiplies that component by $0.5$: after $n$ steps only $0.5^n$ of it remains.

> [!TIP]
> Every iteration multiplies that component by the same number again; how much is left after several iterations?
