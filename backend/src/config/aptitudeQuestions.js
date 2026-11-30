const { createHash } = require('node:crypto');
const { Types } = require('mongoose');
const AptitudeQuestion = require('../models/AptitudeQuestion');

const practice = {
  'Quantitative Aptitude': [
    ['Percentages', 'Easy', 'A shop raises a ₹500 price by 20% and then reduces the new price by 20%. What is the final price?', ['₹480', '₹500', '₹520', '₹600'], 0, 'The two multipliers are 1.2 and 0.8. Their product is 0.96, so the final price is ₹480.'],
    ['Profit and Loss', 'Easy', 'A bicycle bought for ₹4,000 sells for ₹4,600. What is the profit percentage?', ['12%', '13%', '15%', '18%'], 2, 'Profit is ₹600. Divide by the ₹4,000 cost price and multiply by 100 to get 15%.'],
    ['Ratio and Proportion', 'Easy', 'Two interns split ₹1,260 in the ratio 4:5. How much does the larger share receive?', ['₹560', '₹620', '₹680', '₹700'], 3, 'There are nine equal parts worth ₹140 each. The larger share takes five parts.'],
    ['Time and Work', 'Medium', 'One printer completes a batch in 12 minutes and a second in 18 minutes. How long do they take when started together?', ['6 minutes', '7.2 minutes', '9 minutes', '15 minutes'], 1, 'Their rates add to 1/12 + 1/18 = 5/36 batch per minute. Invert the combined rate.'],
    ['Speed and Distance', 'Medium', 'A cyclist rides 24 km at 16 km/h and returns along the same route at 12 km/h. What is the average speed?', ['13 km/h', '96/7 km/h', '14 km/h', '15 km/h'], 1, 'The total distance is 48 km and the total time is 1.5 + 2 = 3.5 hours. Their ratio is 96/7 km/h.'],
    ['Number Systems', 'Medium', 'What is the last digit of 7 raised to the power 43?', ['1', '3', '7', '9'], 1, 'Powers of 7 repeat the last digits 7, 9, 3, 1. The remainder when 43 is divided by 4 is 3.'],
    ['Probability', 'Medium', 'A bag contains five blue and three white tokens. Two tokens are drawn without replacement. What is the probability both are blue?', ['5/8', '5/14', '25/64', '15/28'], 1, 'The probability is (5/8)(4/7) = 20/56 = 5/14.'],
    ['Permutations and Combinations', 'Medium', 'A committee needs two designers from four and one engineer from five. How many committees are possible?', ['10', '20', '30', '60'], 2, 'Choose the designers in 4 choose 2 = 6 ways and the engineer in five ways. Multiply to get 30.'],
    ['Simple and Compound Interest', 'Medium', 'What is the difference between compound and simple interest on ₹10,000 at 10% annually over two years?', ['₹10', '₹100', '₹200', '₹1,000'], 1, 'Simple interest is ₹2,000. Compound interest is ₹10,000 × (1.1² − 1) = ₹2,100.'],
    ['Averages', 'Easy', 'Five deliveries average 18 minutes. A sixth takes 30 minutes. What is the new average?', ['19 minutes', '20 minutes', '22 minutes', '24 minutes'], 1, 'The total is 5 × 18 + 30 = 120 minutes. Divide by six.'],
    ['Mixtures and Alligation', 'Hard', 'How many litres of a 50% solution must be mixed with 8 litres of a 20% solution to get a 30% mixture?', ['2', '3', '4', '6'], 2, 'For x litres, 0.5x + 1.6 = 0.3(x + 8). Solving gives x = 4.']
  ],
  'Logical Reasoning': [
    ['Blood Relations', 'Easy', "Pia is the sister of Dev. Dev is the father of Veer. How is Pia related to Veer?", ['Cousin', 'Aunt', 'Niece', 'Grandmother'], 1, "Pia is Veer's father's sister, so she is his aunt."],
    ['Coding-Decoding', 'Easy', 'Each letter is replaced with the next letter in the alphabet. What does PACK become?', ['QBCL', 'QBDL', 'OBBJ', 'QADL'], 1, 'P → Q, A → B, C → D, and K → L.'],
    ['Seating Arrangements', 'Medium', 'Ira, Noor, Rae, and Sam sit in a row. Rae sits immediately to the right of Noor. Ira sits left of Noor. Sam sits at the right end. Who sits second from the left?', ['Ira', 'Noor', 'Rae', 'Sam'], 1, 'The block Noor–Rae must fit between Ira and Sam. The order is Ira, Noor, Rae, Sam.'],
    ['Number Series', 'Medium', 'What number completes 3, 8, 15, 24, 35, ___?', ['42', '46', '48', '50'], 2, 'The successive increases are 5, 7, 9, and 11. The next increase is 13, giving 48.'],
    ['Direction Sense', 'Easy', 'A runner moves 8 m north, 6 m east, and 8 m south. Where is the runner relative to the starting point?', ['6 m east', '6 m west', '8 m north', '10 m northeast'], 0, 'The north and south movements cancel. The east movement remains.'],
    ['Syllogisms', 'Medium', 'All notebooks are stationery. Some notebooks are recycled. Which statement must follow?', ['All stationery is recycled', 'Some stationery is recycled', 'All recycled objects are notebooks', 'Some notebooks are not stationery'], 1, 'Any recycled notebook belongs to both the stationery and recycled groups.'],
    ['Puzzles', 'Hard', 'Three lockers are labeled Tools, Keys, and Mixed. Each label is wrong. The locker labeled Mixed contains a tool. What are the contents of that locker?', ['Keys only', 'Tools only', 'Both', 'Cannot be determined'], 1, 'The label rules out mixed contents. The observed tool then rules out keys only.'],
    ['Logical Deductions', 'Medium', 'A build reaches staging only if the tests pass. This build did not pass its tests. What follows?', ['It reached staging', 'It did not reach staging', 'The tests never ran', 'It will pass after a retry'], 1, 'Passing tests is necessary for staging. A build without that condition cannot reach staging.']
  ],
  'Verbal Ability': [
    ['Grammar', 'Easy', 'Choose the verb that completes: “Each of the reports ___ a summary.”', ['include', 'are including', 'includes', 'have included'], 2, 'The subject is the singular pronoun “each,” so it takes “includes.”'],
    ['Sentence Correction', 'Medium', 'Which sentence uses parallel structure?', ['The team values testing, to document, and reviewing.', 'The team values testing, documenting, and reviewing.', 'The team values testing, documentation, and to review.', 'The team values to test, documenting, and reviews.'], 1, 'All three objects of “values” use the same gerund form.'],
    ['Vocabulary', 'Easy', 'Which word is closest in meaning to “mitigate”?', ['Measure', 'Conceal', 'Reduce', 'Accelerate'], 2, 'To mitigate a problem is to lessen its severity or impact.'],
    ['Reading Comprehension', 'Medium', 'A library extended evening hours. Visits rose, but loans stayed flat. Staff noted that more visitors studied on site. What does the passage directly support?', ['Every visitor borrowed fewer books', 'The library bought more books', 'More visits did not increase total loans', 'Evening visits caused loans to decline'], 2, 'The passage directly states that visits rose while the number of loans stayed flat.'],
    ['Para Jumbles', 'Medium', 'Order these sentences: P. The team reproduced the issue. Q. A user reported that search failed. R. They traced it to a malformed filter. S. They deployed a fix and verified search.', ['Q, P, R, S', 'P, R, Q, S', 'S, Q, P, R', 'Q, S, P, R'], 0, 'The report precedes reproduction, diagnosis and the verified fix.'],
    ['Error Identification', 'Medium', 'Find the error in: “Neither of the options were suitable for this task.”', ['Neither', 'of the options', 'were', 'for this task'], 2, 'In formal usage “neither” is singular here, so “were” should be “was.”']
  ],
  'Data Interpretation': [
    ['Tables', 'Easy', 'A team completed 32 tickets in May and 40 in June. What was the percentage increase?', ['20%', '25%', '32%', '40%'], 1, 'The increase is eight tickets. Divide eight by the May baseline of 32 to get 25%.'],
    ['Weighted Metrics', 'Hard', 'Test suite A passes 90 of 100 tests. Suite B passes 18 of 20. Suite C passes 12 of 30. What is the combined pass rate?', ['70%', '73.3%', '80%', '90%'], 2, 'The suites pass 120 of 150 total tests. The count-weighted pass rate is 80%.'],
    ['Comparative Data', 'Medium', 'Team A fixed 48 of 60 issues. Team B fixed 55 of 75. Which team has the higher closure rate?', ['Team A', 'Team B', 'Both are equal', 'There is insufficient information'], 0, 'Team A closed 80% of its issues. Team B closed approximately 73.3%.']
  ]
};

async function seedAptitudePractice() {
  const operations = Object.entries(practice).flatMap(([category, questions]) =>
    questions.map(([topic, difficulty, questionText, options, correctIndex, explanation]) => {
      const seed = createHash('sha256').update(`prepnexx-aptitude-v1:${questionText}`).digest('hex').slice(0, 24);
      const letters = ['A', 'B', 'C', 'D'];
      return {
        updateOne: {
          filter: { _id: new Types.ObjectId(seed) },
          update: { $setOnInsert: {
            category, topic, difficulty, questionText, explanation, correctAnswer: letters[correctIndex],
            options: options.map((text, index) => ({ text, optionKey: letters[index] }))
          } },
          upsert: true,
          timestamps: false
        }
      };
    })
  );
  await AptitudeQuestion.bulkWrite(operations, { ordered: false });
}

module.exports = { seedAptitudePractice };
