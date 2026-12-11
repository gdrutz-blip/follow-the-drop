/*
 * Follow the Drop: the stops on the drop's path, in unit order.
 * Each stop belongs to one lesson of Unit 2: Water Systems. A stop opens once
 * the class has been taught up to that lesson. Lesson 15 is the unit test, so
 * it has no stop.
 *
 * detours: what happens to the drop when an answer sends it off course.
 * Every detour is true to the lesson it comes from.
 */
(function () {
  'use strict';
  var FTD = window.FTD = window.FTD || {};

  FTD.LAST_LESSON = 14;

  FTD.STOPS = [
    {
      id: 'ocean', lesson: 1, icon: '🌊', name: 'The Ocean', topic: 'Where Earth’s water is',
      lessonTitle: 'Every Drop Counts',
      intro: 'Your drop starts in the ocean, with almost all of Earth’s water. How much of it can people use?',
      detours: [
        'A current dragged the drop down into the deep ocean, where water can stay for about 3,000 years.',
        'The drop sank too deep for the sun to reach it. It’s stuck in the ocean for now.'
      ]
    },
    {
      id: 'cloud', lesson: 2, icon: '☁️', name: 'Up to the Clouds', topic: 'The water cycle',
      lessonTitle: 'The Water Cycle',
      intro: 'The sun heats the ocean and the drop rises. Name the processes that move it around the planet.',
      detours: [
        'The drop joined other droplets but isn’t heavy enough to fall yet. It’s stuck in the cloud.',
        'The drop fell as snow on a mountain and froze into a glacier. Glaciers move very slowly.'
      ]
    },
    {
      id: 'divide', lesson: 3, icon: '⛰️', name: 'The Divide', topic: 'Watersheds',
      lessonTitle: 'Lab: Build a Watershed',
      intro: 'The drop lands on high ground. Which way it runs decides which watershed it ends up in.',
      detours: [
        'The drop landed on the wrong side of the divide and ran off into the next watershed.',
        'The drop picked up ink from the factory on its way downhill. What’s on the land ends up downstream.'
      ]
    },
    {
      id: 'don', lesson: 4, icon: '🏞️', name: 'Down the Don', topic: 'Our watershed and the Don River',
      lessonTitle: 'Which Watershed Are We In?',
      intro: 'The drop runs off the Oak Ridges Moraine and down the Don River toward Lake Ontario.',
      detours: [
        'The drop hit a parking lot, couldn’t soak in, and rushed into a storm drain.',
        'A storm sent the drop racing down the river, scouring the bank and washing soil downstream.'
      ]
    },
    {
      id: 'aquifer', lesson: 5, icon: '🪨', name: 'Into the Moraine', topic: 'Groundwater',
      lessonTitle: 'Demo: Groundwater in a Tank',
      intro: 'The drop soaks into the sand and gravel of the Oak Ridges Moraine and becomes groundwater.',
      detours: [
        'The drop got stuck between grains of sand deep in the aquifer. Groundwater moves very slowly.',
        'The drop was pumped up a well before it could reach the stream.'
      ]
    },
    {
      id: 'lake', lesson: 6, icon: '🧊', name: 'Lake and Glacier', topic: 'Lakes, weather and ice',
      lessonTitle: 'Demo: Lakes Make Weather + Glaciers',
      intro: 'The drop reaches a Great Lake. Big lakes make their own weather, and ice stores water for a long time.',
      detours: [
        'The drop got blown off the lake as lake-effect snow and landed on the shore.',
        'The drop froze into a glacier. It’s buried under new snow.'
      ]
    },
    {
      id: 'checkpoint', lesson: 7, icon: '🛟', name: 'Checkpoint', topic: 'Mixed review of Lessons 1 to 6',
      lessonTitle: 'Water Systems Quiz', boss: true, from: ['ocean', 'cloud', 'divide', 'don', 'aquifer', 'lake'],
      intro: 'Halfway there. The Checkpoint mixes questions from the first six stops.',
      detours: [
        'The drop took a wrong turn and went back the way it came.',
        'The drop evaporated and has to start this part of the trip again.'
      ]
    },
    {
      id: 'plant', lesson: 8, icon: '🏭', name: 'The Treatment Plant', topic: 'From lake to tap',
      lessonTitle: 'From Lake to Tap',
      intro: 'The drop is pumped in through the intake. Eight steps take it from the lake to a tap.',
      detours: [
        'The drop slipped into a street drain instead. Storm drains go straight to the creek with no treatment.',
        'The drop got stuck in a clump of floc at the bottom of the settling tank.'
      ]
    },
    {
      id: 'tap', lesson: 9, icon: '🚰', name: 'The Tap', topic: 'Water testing',
      lessonTitle: 'Lab: Water Testing + What’s in Our Water?',
      intro: 'The drop comes out of a tap. It looks clear, but clear doesn’t mean clean. Time to test it.',
      detours: [
        'The drop looked clear, so nobody tested it. Clear isn’t clean: back to the lab.',
        'The drop picked up road salt on its way. It still looks clear, but the TDS reading jumped.'
      ]
    },
    {
      id: 'fails', lesson: 10, icon: '🚧', name: 'Broken Checkpoints', topic: 'When the system fails',
      lessonTitle: 'When the System Fails',
      intro: 'Safe water depends on four checkpoints: source, treatment, testing and decisions. What happens when they fail?',
      detours: [
        'A checkpoint failed and the drop slipped through. Another checkpoint has to catch it.',
        'Nobody reported the bad test result, so the drop kept going. Back to the checkpoint.'
      ]
    },
    {
      id: 'walk', lesson: 11, icon: '🪣', name: 'The Water Walk', topic: 'Water is life',
      lessonTitle: 'Water Is Life',
      intro: 'The drop is carried in a copper pail around the Great Lakes. Two ways of seeing water.',
      detours: [
        'The drop washed up on the far shore of the lake. The walk goes on.',
        'The drop spilled out of the pail. Pick it back up and keep walking.'
      ]
    },
    {
      id: 'well', lesson: 12, icon: '🧴', name: 'The Aberfoyle Well', topic: 'Who owns groundwater?',
      lessonTitle: 'Who Owns Groundwater?',
      intro: 'The drop sinks into an aquifer near Aberfoyle, where many users want the same water.',
      detours: [
        'The drop was pumped out faster than rain could refill the aquifer.',
        'The water table dropped around the well and left the drop behind.'
      ]
    },
    {
      id: 'dry', lesson: 13, icon: '🏜️', name: 'Day Zero', topic: 'Running dry',
      lessonTitle: 'Running Dry',
      intro: 'The drop is carried far away, to a city where the dams are running low.',
      detours: [
        'The drop evaporated from a half-empty dam before anyone could use it.',
        'The drop went to water a farm field. Worldwide, most fresh water goes to farms.'
      ]
    },
    {
      id: 'home', lesson: 14, icon: '🏁', name: 'Home Stretch', topic: 'Unit review and water tech',
      lessonTitle: 'Review Stations', boss: true, from: 'all',
      intro: 'The last stop. Water tech questions, then a mix from the whole trip.',
      detours: [
        'A wave washed the drop back up the beach. One more try.',
        'The drop took the long way around. Keep going: the ocean is close.'
      ]
    }
  ];

  FTD.stopById = function (id) {
    for (var i = 0; i < FTD.STOPS.length; i++) if (FTD.STOPS[i].id === id) return FTD.STOPS[i];
    return null;
  };
})();
