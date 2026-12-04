import { initialize as step0 } from "./platform/bundle-helpers.js";
import { initialize as step1 } from "./vendor/three-runtime.js";
import { initialize as step2 } from "./scenes/postprocessing.js";
import { initialize as step3 } from "./vendor/gltf-loader.js";
import { initialize as step4 } from "./scenes/alpaca/pose.js";
import { initialize as step5 } from "./scenes/alpaca/fur.js";
import { initialize as step6 } from "./scenes/alpaca/idle.js";
import { initialize as step7 } from "./scenes/alpaca/celebration.js";
import { initialize as step8 } from "./scenes/alpaca/fatigue.js";
import { initialize as step9 } from "./scenes/alpaca/gait.js";
import { initialize as step10 } from "./scenes/alpaca/mood.js";
import { initialize as step11 } from "./scenes/alpaca/skills.js";
import { initialize as step12 } from "./scenes/alpaca/rig.js";
import { initialize as step13 } from "./platform/quality.js";
import { initialize as step14 } from "./scenes/alpaca/model.js";
import { initialize as step15 } from "./scenes/lighting.js";
import { initialize as step16 } from "./audio/engine.js";
import { initialize as step17 } from "./app/navigation.js";
import { initialize as step18 } from "./ui/components.js";
import { initialize as step19 } from "./data/equipment.js";
import { initialize as step20 } from "./state/initial-state.js";
import { initialize as step21 } from "./data/catalog.js";
import { initialize as step22 } from "./race/odds.js";
import { initialize as step23 } from "./race/simulation.js";
import { initialize as step24 } from "./platform/image-loading.js";
import { initialize as step25 } from "./scenes/equipment.js";
import { initialize as step26 } from "./scenes/feature-stage.js";
import { initialize as step27 } from "./platform/clock.js";
import { initialize as step28 } from "./systems/breeding-rank.js";
import { initialize as step29 } from "./systems/career.js";
import { initialize as step30 } from "./scenes/fleece.js";
import { initialize as step31 } from "./ui/ranch-hub.js";
import { initialize as step32 } from "./systems/fields.js";
import { initialize as step33 } from "./scenes/particles.js";
import { initialize as step34 } from "./scenes/wool-patterns.js";
import { initialize as step35 } from "./ui/screens/shearing.js";
import { initialize as step36 } from "./ui/screens/farm.js";
import { initialize as step37 } from "./scenes/carrots.js";
import { initialize as step38 } from "./scenes/crop-effects.js";
import { initialize as step39 } from "./scenes/feed-effects.js";
import { initialize as step40 } from "./ui/screens/feeding.js";
import { initialize as step41 } from "./ui/screens/storage.js";
import { initialize as step42 } from "./ui/screens/care.js";
import { initialize as step43 } from "./ui/screens/career.js";
import { initialize as step44 } from "./ui/screens/races.js";
import { initialize as step45 } from "./ui/screens/skills.js";
import { initialize as step46 } from "./scenes/breeding-stage.js";
import { initialize as step47 } from "./scenes/inheritance-effects.js";
import { initialize as step48 } from "./ui/screens/breeding.js";
import { initialize as step49 } from "./ui/screens/training.js";
import { initialize as step50 } from "./ui/screens/herd.js";
import { initialize as step51 } from "./ui/screens/ranch.js";
import { initialize as step52 } from "./ui/screens/shop.js";
import { initialize as step53 } from "./ui/screens/social.js";
import { initialize as step54 } from "./ui/screens/missions.js";
import { initialize as step55 } from "./systems/headline-cup.js";
import { initialize as step56 } from "./systems/mail.js";
import { initialize as step57 } from "./ui/screens/headline-cup.js";
import { initialize as step58 } from "./ui/screens/buildings.js";
import { initialize as step59 } from "./ui/screens/wool-orders.js";
import { initialize as step60 } from "./ui/screens/championship.js";
import { initialize as step61 } from "./ui/screens/retirement.js";
import { initialize as step62 } from "./app/features.js";
import { initialize as step63 } from "./platform/mobile.js";
import { initialize as step64 } from "./scenes/ranch-world.js";
import { initialize as step65 } from "./scenes/ranch.js";
import { initialize as step66 } from "./ui/screens/home.js";
import { initialize as step67 } from "./ui/legacy-mock.js";
import { initialize as step68 } from "./scenes/race-track.js";
import { initialize as step69 } from "./scenes/race-portraits.js";
import { initialize as step70 } from "./ui/screens/race-hud.js";
import { initialize as step71 } from "./race/controller.js";
import { initialize as step72 } from "./platform/safe-area.js";
import { initialize as step73 } from "./app/bootstrap.js";

// Preserve the imported build's initialization order across live ES module bindings.
step0(); // platform/bundle-helpers
step1(); // vendor/three-runtime
step2(); // scenes/postprocessing
step3(); // vendor/gltf-loader
step4(); // scenes/alpaca/pose
step5(); // scenes/alpaca/fur
step6(); // scenes/alpaca/idle
step7(); // scenes/alpaca/celebration
step8(); // scenes/alpaca/fatigue
step9(); // scenes/alpaca/gait
step10(); // scenes/alpaca/mood
step11(); // scenes/alpaca/skills
step12(); // scenes/alpaca/rig
step13(); // platform/quality
step14(); // scenes/alpaca/model
step15(); // scenes/lighting
step16(); // audio/engine
step17(); // app/navigation
step18(); // ui/components
step19(); // data/equipment
step20(); // state/initial-state
step21(); // data/catalog
step22(); // race/odds
step23(); // race/simulation
step24(); // platform/image-loading
step25(); // scenes/equipment
step26(); // scenes/feature-stage
step27(); // platform/clock
step28(); // systems/breeding-rank
step29(); // systems/career
step30(); // scenes/fleece
step31(); // ui/ranch-hub
step32(); // systems/fields
step33(); // scenes/particles
step34(); // scenes/wool-patterns
step35(); // ui/screens/shearing
step36(); // ui/screens/farm
step37(); // scenes/carrots
step38(); // scenes/crop-effects
step39(); // scenes/feed-effects
step40(); // ui/screens/feeding
step41(); // ui/screens/storage
step42(); // ui/screens/care
step43(); // ui/screens/career
step44(); // ui/screens/races
step45(); // ui/screens/skills
step46(); // scenes/breeding-stage
step47(); // scenes/inheritance-effects
step48(); // ui/screens/breeding
step49(); // ui/screens/training
step50(); // ui/screens/herd
step51(); // ui/screens/ranch
step52(); // ui/screens/shop
step53(); // ui/screens/social
step54(); // ui/screens/missions
step55(); // systems/headline-cup
step56(); // systems/mail
step57(); // ui/screens/headline-cup
step58(); // ui/screens/buildings
step59(); // ui/screens/wool-orders
step60(); // ui/screens/championship
step61(); // ui/screens/retirement
step62(); // app/features
step63(); // platform/mobile
step64(); // scenes/ranch-world
step65(); // scenes/ranch
step66(); // ui/screens/home
step67(); // ui/legacy-mock
step68(); // scenes/race-track
step69(); // scenes/race-portraits
step70(); // ui/screens/race-hud
step71(); // race/controller
step72(); // platform/safe-area
step73(); // app/bootstrap
