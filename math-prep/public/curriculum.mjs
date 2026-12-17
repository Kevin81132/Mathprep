const chapter = (style, name, sections) => ({
  style, name,
  sections: sections.trim().split('\n').map(line => {
    const [name, ...drills] = line.split('|');
    return {name, drills};
  })
});

export const aaChapters = [
chapter(0,'From patterns to generalizations: sequences, series and proof',`
Sequences, series and sigma notation|Sigma notation
Arithmetic and geometric sequences and series|Arithmetic sequences|Geometric sequences
Proof|Induction
Counting principles and the binomial theorem|Counting|Binomial expansion
`),
chapter(1,'Representing relationships: functions',`
Functional relationships|Linear models|Coordinate geometry
Special functions and their graphs|Quadratic graphs|Rational graphs
Classification of functions|Even and odd functions
Operations with functions|Composite functions|Inverse functions
Function transformations|Graph transformations
`),
chapter(0,'Expanding the number system: complex numbers',`
Quadratic equations and inequalities|Quadratic inequality
Complex numbers|Complex numbers
Polynomial equations and inequalities|Polynomial division
The fundamental theorem of algebra|Conjugate roots
Solving equations and inequalities|Absolute value inequalities
Solving systems of linear equations|Linear systems
`),
chapter(4,'Measuring change: differentiation',`
Limits, continuity and convergence|Removable discontinuity
The derivative of a function|First principles|Tangents
Differentiation rules|Product rule
Graphical interpretation of the derivatives|Stationary points
Applications of differential calculus|Optimization
Implicit differentiation and related rates|Implicit differentiation|Related rates
`),
chapter(3,'Analysing data and quantifying randomness: statistics and probability',`
Sampling|Stratified sampling
Descriptive statistics|Measures of center
The justification of statistical techniques|Resistant statistics
Correlation, causation and linear regression|Linear regression interpretation
`),
chapter(2,'Relationships in space: geometry and trigonometry',`
The properties of three-dimensional space|Scale and volume|Space diagonals
Angles of measure|Radians and sectors
Ratios and identities|Right triangles|Cosine rule|Sine rule|Double angle
Trigonometric functions|Sinusoidal modeling
Trigonometric equations|Trig equations
`),
chapter(4,'Generalizing relationships: exponents, logarithms and integration',`
Integration as antidifferentiation and definite integrals|Recovering a function|Area under a curve
Exponents and logarithms|Logarithms|Exponential equations|Scientific notation
Derivatives of exponential and logarithmic functions; tangents and normals|Log tangent
Integration techniques|Integration by parts|Substitution
`),
chapter(4,'Modelling change: more calculus',`
Areas and volumes|Volumes of revolution
Kinematics|Particle motion
Ordinary differential equations (ODEs)|Separable equations
Limits revisited|L’Hôpital’s rule
`),
chapter(2,'Modelling 3D space: Vectors',`
Geometrical representation of Vectors|Displacement vectors
Introduction to vector algebra|Vector combinations
Scalar product and its properties|Vector geometry
Vector equation of a line|Line through two points
Vector product and properties|Cross product
Vector equation of a plane|Plane through a point
Lines, planes and angles|Line-plane intersection
Application of vectors|Moving objects
`),
chapter(0,'Equivalent systems of representation: more complex numbers',`
Forms of a complex number|Polar form
Operations with complex numbers in polar form|Polar multiplication
Powers and roots of complex numbers in polar form|Complex roots
`),
chapter(3,'Valid comparisons and informed decisions: probability distributions',`
Axiomatic probability systems|Conditional probability
Probability distributions|Expected value
Continuous random variables|Continuous random variables
Binomial distribution|Binomial probability
The normal distribution|Normal distribution
`)
];

const course = sections => sections.map((text,index) => chapter(index, [
  'Number and algebra','Functions','Geometry and trigonometry','Statistics and probability','Calculus'
][index],text));

export const otherTracks = {
aasl:course([
`Sequences and series|Arithmetic sequences|Geometric sequences
Financial applications and scientific notation|Compound interest|Scientific notation
Exponents and logarithms|Exponential equations|Logarithms
Binomial theorem and direct proof|Binomial expansion|Direct proof`,
`Function notation, composition and inverses|Inverse functions|Composite functions
Quadratics and rational graphs|Quadratic graphs|Rational graphs
Linear, exponential and logarithmic functions|Linear models|Exponential models|Log graphs
Graph transformations|Graph transformations`,
`Coordinate and three-dimensional geometry|Coordinate geometry|Space diagonals
Triangle geometry|Right triangles|Cosine rule|Sine rule
Radians, arcs and sectors|Radians and sectors
Trig functions, identities and equations|Sinusoidal modeling|Trig equations|Pythagorean identity`,
`Sampling, descriptive and bivariate statistics|Measures of center|Stratified sampling|Linear regression interpretation
Probability and conditional probability|Conditional probability
Discrete distributions and expectation|Expected value
Binomial and normal distributions|Binomial probability|Normal distribution`,
`Differentiation and tangents|Tangents|Log tangent
Stationary points and optimization|Stationary points|Optimization
Antiderivatives and definite integrals|Area under a curve|Recovering a function
Kinematics|Particle motion`
]),
aisl:course([
`Numerical skills and scientific notation|Scientific notation|Percentage error
Sequences and series|Arithmetic sequences|Geometric sequences
Financial mathematics|Compound interest
Systems of equations|Linear systems 2D`,
`Linear and quadratic models|Linear models|Quadratic graphs
Exponential, logarithmic and variation models|Exponential models|Log graphs|Inverse variation
Sinusoidal models and inverse functions|Sinusoidal modeling|Inverse functions`,
`Coordinate and three-dimensional geometry|Coordinate geometry|Scale and volume|Space diagonals
Triangles and circles|Right triangles|Cosine rule|Sine rule|Circle arc in degrees
Voronoi diagrams|Voronoi boundaries`,
`Descriptive statistics and sampling|Measures of center|Stratified sampling
Regression and correlation|Linear regression interpretation|Spearman rank
Probability and discrete distributions|Conditional probability|Expected value
Binomial and normal distributions|Binomial probability|Normal distribution
Hypothesis testing|Chi-squared tests|Two-sample t-test`,
`Derivatives and rates of change|Tangents|Rates of change
Stationary points and optimization|Stationary points|Optimization
Antiderivatives and areas|Recovering a function|Area under a curve
Trapezoidal rule|Trapezoidal approximation`
]),
aihl:course([
`Numerical skills and sequences|Scientific notation|Arithmetic sequences|Geometric sequences
Financial mathematics|Compound interest
Systems of equations and matrices|Linear systems|Matrix operations
Complex numbers|Complex numbers|Polar form`,
`Linear, quadratic and exponential models|Linear models|Quadratic graphs|Exponential models
Logarithmic and variation models|Log graphs|Inverse variation
Sinusoidal, logistic and piecewise models|Sinusoidal modeling|Logistic models|Piecewise models
Composition, inverses and transformations|Composite functions|Inverse functions|Graph transformations`,
`Triangles, circles and three-dimensional geometry|Right triangles|Cosine rule|Sine rule|Circle arc in degrees|Space diagonals
Coordinate geometry and Voronoi diagrams|Coordinate geometry|Voronoi boundaries
Vectors and transformations|Displacement vectors|Vector combinations|Plane transformations
Graph theory and shortest paths|Weighted graphs`,
`Descriptive statistics, correlation and regression|Measures of center|Linear regression interpretation|Spearman rank
Probability and discrete distributions|Conditional probability|Expected value|Binomial probability|Poisson probability
Normal distribution and statistical inference|Normal distribution|Confidence intervals|Chi-squared tests|Two-sample t-test
Transition matrices and Markov chains|Matrices and transitions`,
`Differentiation and optimization|Tangents|Stationary points|Optimization|Rates of change
Integrals, areas and volumes|Recovering a function|Area under a curve|Volumes of revolution
Numerical integration|Trapezoidal approximation
Differential equations and Euler’s method|Euler’s method|Separable equations`
])
};

const ib = 'https://www.ibo.org/programmes/diploma-programme/curriculum/mathematics/';
const revision = 'https://www.revisionvillage.com/ib-math/';
export const sources = {
  aahl:[[ib,'IB Mathematics curriculum']],
  aasl:[[ib,'IB Mathematics curriculum'],[revision+'analysis-and-approaches-sl/questionbank/','AA SL topic cross-check']],
  aisl:[[ib,'IB Mathematics curriculum'],[revision+'applications-and-interpretation-sl/questionbank/','AI SL topic cross-check']],
  aihl:[[ib,'IB Mathematics curriculum'],[revision+'applications-and-interpretation-hl/questionbank/','AI HL topic cross-check']]
};
