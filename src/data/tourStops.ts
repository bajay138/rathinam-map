import { TourStop } from '../types/campus';

export const TOUR_STOPS: TourStop[] = [
  {
    id: 'stop-1',
    stopNumber: 1,
    locationId: 'main-entrance',
    title: 'Campus Main Entrance',
    titleTa: 'முதன்மை நுழைவாயில்',
    narration:
      'Welcome to Rathinam 3D Smart Campus. Begin at the Highway 948 / Madukkarai Road entrance leading west into the academic and innovation precinct.',
    narrationTa:
      'ரத்தினம் 3D ஸ்மார்ட் வளாகத்திற்கு வரவேற்கிறோம். நெடுஞ்சாலை 948 நுழைவாயிலிலிருந்து நமது சுற்றுலா தொடங்குகிறது.',
    durationSec: 11,
    cameraOffset: [36, 18, 28],
  },
  {
    id: 'stop-2',
    stopNumber: 2,
    locationId: 'tech-park',
    title: 'Rathinam Tech Park',
    titleTa: 'ரத்தினம் டெக் பார்க்',
    narration:
      'You are now viewing Rathinam Tech Park, modeled as a contemporary dark-glass technology hub alongside the eastern Highway 948 corridor.',
    narrationTa:
      'நீங்கள் தற்போது நவீன கண்ணாடி முகப்பு கொண்ட ரத்தினம் டெக் பார்க்கைப் பார்க்கிறீர்கள்.',
    durationSec: 11,
    cameraOffset: [34, 24, 34],
  },
  {
    id: 'stop-3',
    stopNumber: 3,
    locationId: 'aic-raise',
    title: 'AIC RAISE Business Incubator',
    titleTa: 'AIC RAISE தொழில் முனைவோர் மையம்',
    narration:
      'Adjacent to the Tech Park stands the AIC RAISE Business Incubator, linking startup studios directly with Rathinam Global University.',
    narrationTa:
      'டெக் பார்க் அருகே ஸ்டார்ட்அப் மற்றும் தொழில் முனைவோர் மையமான AIC RAISE அமைந்துள்ளது.',
    durationSec: 11,
    cameraOffset: [24, 18, 28],
  },
  {
    id: 'stop-4',
    stopNumber: 4,
    locationId: 'global-university',
    title: 'Rathinam Global University',
    titleTa: 'ரத்தினம் குளோபல் பல்கலைக்கழகம்',
    narration:
      'Rathinam Global University forms the central academic anchor east of the diagonal railway corridor, connected to Rathinam College and the Sports Ground.',
    narrationTa:
      'ரயில் பாதைக்குக் கிழக்கே அமைந்துள்ள ரத்தினம் குளோபல் பல்கலைக்கழகம் கல்வி வளாகத்தின் மையமாகத் திகழ்கிறது.',
    durationSec: 12,
    cameraOffset: [30, 22, 38],
  },
  {
    id: 'stop-5',
    stopNumber: 5,
    locationId: 'sports-ground',
    title: 'Sports Ground & Turf',
    titleTa: 'விளையாட்டு மைதானம் & டர்ஃப்',
    narration:
      'South of the university lies the main green Sports Ground, paired with the fenced Sports Turf court along Rathinam College Road.',
    narrationTa:
      'பல்கலைக்கழகத்திற்குத் தெற்கே பரந்த விளையாட்டு மைதானமும், காலேஜ் சாலையில் டர்ஃப் திடலும் அமைந்துள்ளன.',
    durationSec: 11,
    cameraOffset: [38, 28, 42],
  },
  {
    id: 'stop-6',
    stopNumber: 6,
    locationId: 'grand-hall',
    title: 'Rathinam Grand Hall',
    titleTa: 'ரத்தினம் கிராண்ட் ஹால்',
    narration:
      'Our tour concludes at the expansive silver-roofed Rathinam Grand Hall, adjacent to the yellow Bus Parking yard and Liora Girls Hostels.',
    narrationTa:
      'வெள்ளி கூரை கொண்ட பிரம்மாண்ட ரத்தினம் கிராண்ட் ஹாலில் நமது சுற்றுலா நிறைவடைகிறது.',
    durationSec: 12,
    cameraOffset: [34, 22, 36],
  },
];
