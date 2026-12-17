const sections = text => text.trim().split('\n').map(line => {
  const [name,...drills]=line.split('|');
  return {name,drills};
});

export const aihlSections = [
sections(`
Number Skills|Scientific notation
Sequences & Series|Arithmetic sequences|Geometric sequences
Financial Mathematics|Compound interest
Complex Numbers|Complex numbers|Polar form
Matrices|Matrix operations
Systems of Linear Equations|Linear systems
`),
sections(`
Straight Line Equations|Coordinate geometry
Linear Functions|Linear models
Quadratic Functions|Quadratic graphs
Cubic Functions
Direct & Inverse Variation|Inverse variation
Exponential Functions|Exponential models
Logarithmic Functions|Log graphs
Sinusoidal Functions|Sinusoidal modeling
Logistic Functions|Logistic models
Piecewise Functions|Piecewise models
Other Functions
Composite Functions|Composite functions
Inverse Functions|Inverse functions
Function Transformations|Graph transformations
`).map((section,i)=>({...section,group:i<7?'Functions I':'Functions II'})),
sections(`
Geometry of 3D Shapes|Space diagonals
Triangle Geometry|Right triangles|Cosine rule|Sine rule
Circle Geometry|Circle arc in degrees
Mixed Geometry
Voronoi Diagrams|Voronoi boundaries
Geometric Transformations|Plane transformations
Vectors|Displacement vectors|Vector combinations
Graph Theory|Weighted graphs
`),
sections(`
Descriptive Statistics|Measures of center
Probability|Conditional probability
Transition Matrices & Markov Chains|Matrices and transitions
Discrete Probability Distributions|Expected value
The Binomial Distribution|Binomial probability
The Poisson Distribution|Poisson probability
The Normal Distribution|Normal distribution
Linear Regression|Linear regression interpretation
Spearman's Rank|Spearman rank
Non-Linear Regression
Chi Squared Tests|Chi-squared tests
t-Tests and z-Tests|Two-sample t-test
Confidence Intervals|Confidence intervals
Linear Regression Tests
Tests for Population Mean and Proportion
`).map((section,i)=>({...section,group:i<7?'Statistics & Probability I':'Statistics & Probability II'})),
sections(`
Differentiation|Tangents|Rates of change
Optimization|Stationary points|Optimization
Anti-Differentiation|Recovering a function
Integration & Areas|Area under a curve
The Trapezoidal Rule|Trapezoidal approximation
Integration & Volumes|Volumes of revolution
Kinematics
Differential Equations|Euler’s method|Separable equations
`)
];
