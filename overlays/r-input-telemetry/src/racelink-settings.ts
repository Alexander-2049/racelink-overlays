// GENERATED FROM racelink.overlay.json BY racelink-overlay. DO NOT EDIT.
//
// Settings live in "settings" of racelink.overlay.json (or Racelink Studio → Settings):
// Racelink builds the settings panel and the values it sends from there, never from
// this file, and the next update overwrites anything written here by hand.
//
// To add or change a setting:
//   1. Edit "settings" in racelink.overlay.json.
//   2. This file updates by itself while `npm run dev` runs and on `npm run build`;
//      run `npm run typegen` to update it now.
//   3. Read the value as overlay.settings.<key>.
//
// "Property ... does not exist on type 'Settings'" means this file is out of date:
// run `npm run typegen`, do not edit it.

export interface Settings {
  /** Theme */
  readonly Theme: "CLASSIC" | "LUMINA";
  /** Dark mode */
  readonly DarkMode: boolean;
  /** Render rate (FPS) */
  readonly RenderFPS: number;
  /** Background opacity */
  readonly Opacity: number;
  /** Font */
  readonly FontFamily: "Montserrat" | "Roboto" | "RobotoMono" | "TitilliumWeb" | "Exo2" | "BarlowCondensed" | "JetBrainsMono" | "Geist";
  /** Weight */
  readonly FontWeight: "Regular" | "Medium" | "Semibold" | "Bold" | "Extra";
  /** Overlay header */
  readonly ShowTitle: boolean;
  /** Header colour */
  readonly OverlayTitleColor: string;
  /** Component order */
  readonly "order.ComponentOrder": readonly Readonly<{ id: "ShowGearSpeed" | "ShowWheel" | "ShowTelemetry" | "ShowPedals" | "gMeter"; visible: boolean }>[];
  /** Steering */
  readonly ShowWheel: boolean;
  /** Wheel type */
  readonly WheelType: "iracing" | "simple" | "f1" | "formula" | "gt" | "normal" | "rally" | "truck" | "oldschool" | "ship" | "ascherv2" | "fanatecformula" | "fanatecporsche" | "fanatecpodiumnascar";
  /** Wheel turns up to */
  readonly WheelDegrees: number;
  /** Gears */
  readonly ShowGear: boolean;
  /** Speed */
  readonly ShowSpeed: boolean;
  /** Gear and speed */
  readonly ShowGearSpeed: boolean;
  /** Gear */
  readonly ShowGearSpeed_Gear: boolean;
  /** Speed */
  readonly ShowGearSpeed_Speed: boolean;
  /** Gear size */
  readonly ShowGearSpeed_GearSize: number;
  /** Telemetry chart */
  readonly ShowTelemetry: boolean;
  /** History length */
  readonly TelemetryHistorySeconds: number;
  /** Line size */
  readonly TelemetryLineSize: number;
  /** Highlighted */
  readonly HighlightTelemetryLines: boolean;
  /** Background colour */
  readonly TelemetryBackgroundColor: string;
  /** Show throttle */
  readonly ShowThrottleTelemetry: boolean;
  /** Throttle colour */
  readonly ThrottleLineColor: string;
  /** Throttle opacity */
  readonly ThrottleLineOpacity: number;
  /** Show brake */
  readonly ShowBrakeTelemetry: boolean;
  /** Brake colour */
  readonly BrakeLineColor: string;
  /** Brake opacity */
  readonly BrakeLineOpacity: number;
  /** Show ABS */
  readonly ShowABSBrakeTelemetry: boolean;
  /** Line style */
  readonly ABSBrakeTelemetryLine: "OFF" | "LINE" | "DOTTED";
  /** ABS colour */
  readonly BrakeABSLineColor: string;
  /** Show clutch */
  readonly ShowClutchTelemetry: boolean;
  /** Clutch colour */
  readonly CluthLineColor: string;
  /** Show speed */
  readonly ShowSpeedTelemetry: boolean;
  /** Speed colour */
  readonly SpeedLineColor: string;
  /** Show steering */
  readonly ShowWheelTelemetry: boolean;
  /** Steering colour */
  readonly WheelLineColor: string;
  /** Vertical lines */
  readonly VerticalGridLine: "none" | "line" | "dashed";
  /** Horizontal lines */
  readonly HorizontalGridLine: "none" | "line" | "dashed";
  /** Centre line */
  readonly MiddleAxisGridLine: "none" | "line" | "dashed";
  /** Pedal inputs */
  readonly ShowPedals: boolean;
  /** Bar style */
  readonly PedalBarsStyle: "classic" | "minimal";
  /** Edge indicator */
  readonly PedalInputIndicator: "none" | "caps";
  /** Input values */
  readonly ShowInputValues: boolean;
  /** Show throttle */
  readonly ShowThrottleBar: boolean;
  /** Show brake */
  readonly ShowBrakeBar: boolean;
  /** Show ABS in the bar */
  readonly ShowABSInBar: boolean;
  /** Show clutch */
  readonly ShowClutchBar: boolean;
  /** G-meter */
  readonly gMeter: boolean;
  /** Dot */
  readonly GDot: boolean;
  /** Dot colour */
  readonly GDotColor: string;
  /** Trail colour */
  readonly GDotHistoryColor: string;
  /** Trail fade time */
  readonly GDotDecay: number;
  /** Trail length */
  readonly GDotHistory: number;
  /** Dot radius */
  readonly GDotRadius: number;
  /** Current value */
  readonly GCurrent: boolean;
  /** Peak value */
  readonly GPeak: boolean;
  /** Limit outline */
  readonly GEnvelope: boolean;
  /** Outline colour */
  readonly GEnvelopeColor: string;
  /** Outline width */
  readonly GEnvelopeLineSize: number;
  /** Widget */
  readonly "TopWidget1.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "TopWidget1.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "TopWidget1.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "TopWidget1.Opacity": number;
  /** Custom background colour */
  readonly "TopWidget1.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "TopWidget1.BackgroundColor": string;
  /** Custom icon colour */
  readonly "TopWidget1.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "TopWidget1.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "TopWidget1.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "TopWidget1.ValueColor": string;
  /** Scrolling text */
  readonly "TopWidget1.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "TopWidget1.FixedWidth": boolean;
  /** Width */
  readonly "TopWidget1.Width": number;
  /** Widget */
  readonly "TopWidget2.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "TopWidget2.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "TopWidget2.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "TopWidget2.Opacity": number;
  /** Custom background colour */
  readonly "TopWidget2.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "TopWidget2.BackgroundColor": string;
  /** Custom icon colour */
  readonly "TopWidget2.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "TopWidget2.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "TopWidget2.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "TopWidget2.ValueColor": string;
  /** Scrolling text */
  readonly "TopWidget2.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "TopWidget2.FixedWidth": boolean;
  /** Width */
  readonly "TopWidget2.Width": number;
  /** Widget */
  readonly "TopWidget3.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "TopWidget3.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "TopWidget3.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "TopWidget3.Opacity": number;
  /** Custom background colour */
  readonly "TopWidget3.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "TopWidget3.BackgroundColor": string;
  /** Custom icon colour */
  readonly "TopWidget3.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "TopWidget3.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "TopWidget3.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "TopWidget3.ValueColor": string;
  /** Scrolling text */
  readonly "TopWidget3.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "TopWidget3.FixedWidth": boolean;
  /** Width */
  readonly "TopWidget3.Width": number;
  /** Widget */
  readonly "TopWidget4.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "TopWidget4.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "TopWidget4.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "TopWidget4.Opacity": number;
  /** Custom background colour */
  readonly "TopWidget4.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "TopWidget4.BackgroundColor": string;
  /** Custom icon colour */
  readonly "TopWidget4.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "TopWidget4.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "TopWidget4.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "TopWidget4.ValueColor": string;
  /** Scrolling text */
  readonly "TopWidget4.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "TopWidget4.FixedWidth": boolean;
  /** Width */
  readonly "TopWidget4.Width": number;
  /** Widget */
  readonly "TopWidget5.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "TopWidget5.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "TopWidget5.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "TopWidget5.Opacity": number;
  /** Custom background colour */
  readonly "TopWidget5.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "TopWidget5.BackgroundColor": string;
  /** Custom icon colour */
  readonly "TopWidget5.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "TopWidget5.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "TopWidget5.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "TopWidget5.ValueColor": string;
  /** Scrolling text */
  readonly "TopWidget5.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "TopWidget5.FixedWidth": boolean;
  /** Width */
  readonly "TopWidget5.Width": number;
  /** Widget */
  readonly "BottomWidget1.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "BottomWidget1.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "BottomWidget1.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "BottomWidget1.Opacity": number;
  /** Custom background colour */
  readonly "BottomWidget1.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "BottomWidget1.BackgroundColor": string;
  /** Custom icon colour */
  readonly "BottomWidget1.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "BottomWidget1.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "BottomWidget1.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "BottomWidget1.ValueColor": string;
  /** Scrolling text */
  readonly "BottomWidget1.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "BottomWidget1.FixedWidth": boolean;
  /** Width */
  readonly "BottomWidget1.Width": number;
  /** Widget */
  readonly "BottomWidget2.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "BottomWidget2.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "BottomWidget2.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "BottomWidget2.Opacity": number;
  /** Custom background colour */
  readonly "BottomWidget2.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "BottomWidget2.BackgroundColor": string;
  /** Custom icon colour */
  readonly "BottomWidget2.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "BottomWidget2.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "BottomWidget2.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "BottomWidget2.ValueColor": string;
  /** Scrolling text */
  readonly "BottomWidget2.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "BottomWidget2.FixedWidth": boolean;
  /** Width */
  readonly "BottomWidget2.Width": number;
  /** Widget */
  readonly "BottomWidget3.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "BottomWidget3.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "BottomWidget3.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "BottomWidget3.Opacity": number;
  /** Custom background colour */
  readonly "BottomWidget3.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "BottomWidget3.BackgroundColor": string;
  /** Custom icon colour */
  readonly "BottomWidget3.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "BottomWidget3.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "BottomWidget3.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "BottomWidget3.ValueColor": string;
  /** Scrolling text */
  readonly "BottomWidget3.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "BottomWidget3.FixedWidth": boolean;
  /** Width */
  readonly "BottomWidget3.Width": number;
  /** Widget */
  readonly "BottomWidget4.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "BottomWidget4.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "BottomWidget4.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "BottomWidget4.Opacity": number;
  /** Custom background colour */
  readonly "BottomWidget4.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "BottomWidget4.BackgroundColor": string;
  /** Custom icon colour */
  readonly "BottomWidget4.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "BottomWidget4.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "BottomWidget4.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "BottomWidget4.ValueColor": string;
  /** Scrolling text */
  readonly "BottomWidget4.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "BottomWidget4.FixedWidth": boolean;
  /** Width */
  readonly "BottomWidget4.Width": number;
  /** Widget */
  readonly "BottomWidget5.Widget": "None" | "CurrentPosition" | "Speed" | "Rpm" | "Gear" | "TrackTemp" | "AirTemp" | "WindSpeed" | "RelativeHumidity" | "TrackWetDryStatus" | "Sof" | "Incidents" | "SessionTimer" | "RemainingSessionTime" | "LapCounter" | "CurrentLapNumber" | "RemainingLaps" | "TrackTime" | "LocalPCTime" | "LocalPCTime12h" | "LastLapTime" | "FastestLapTime" | "CurrentLapTime" | "BrakeBias" | "WaterTemp" | "OilTemp" | "Abs" | "TractionControl" | "Fuel" | "RemainingFuelLaps" | "PushToPass" | "SessionType" | "TrackName" | "CarName" | "CarNumber" | "iRating" | "PositionGained" | "TotalNumberOfDrivers" | "TotalNumberOfClassDrivers";
  /** Theme */
  readonly "BottomWidget5.Theme": "transparent" | "default" | "carbon" | "glass" | "hex" | "slider" | "lcd" | "stripe";
  /** Widget title */
  readonly "BottomWidget5.IconType": "ICON" | "TEXT" | "NONE";
  /** Opacity */
  readonly "BottomWidget5.Opacity": number;
  /** Custom background colour */
  readonly "BottomWidget5.BackgroundColorEnabled": boolean;
  /** Background colour */
  readonly "BottomWidget5.BackgroundColor": string;
  /** Custom icon colour */
  readonly "BottomWidget5.IconColorEnabled": boolean;
  /** Icon colour */
  readonly "BottomWidget5.OverlayLabelOrIconColor": string;
  /** Custom value colour */
  readonly "BottomWidget5.ValueColorEnabled": boolean;
  /** Value colour */
  readonly "BottomWidget5.ValueColor": string;
  /** Scrolling text */
  readonly "BottomWidget5.ScrollTextEnabled": boolean;
  /** Fixed width */
  readonly "BottomWidget5.FixedWidth": boolean;
  /** Width */
  readonly "BottomWidget5.Width": number;
}

export const defaultSettings: Settings = {
  "Theme": "LUMINA",
  "DarkMode": false,
  "RenderFPS": 60,
  "Opacity": 0.8,
  "FontFamily": "Montserrat",
  "FontWeight": "Semibold",
  "ShowTitle": false,
  "OverlayTitleColor": "#d10404",
  "order.ComponentOrder": [
    {
      "id": "ShowGearSpeed",
      "visible": true
    },
    {
      "id": "ShowWheel",
      "visible": true
    },
    {
      "id": "ShowTelemetry",
      "visible": true
    },
    {
      "id": "ShowPedals",
      "visible": true
    },
    {
      "id": "gMeter",
      "visible": true
    }
  ],
  "ShowWheel": true,
  "WheelType": "iracing",
  "WheelDegrees": 540,
  "ShowGear": true,
  "ShowSpeed": true,
  "ShowGearSpeed": true,
  "ShowGearSpeed_Gear": true,
  "ShowGearSpeed_Speed": true,
  "ShowGearSpeed_GearSize": 60,
  "ShowTelemetry": true,
  "TelemetryHistorySeconds": 6.5,
  "TelemetryLineSize": 8,
  "HighlightTelemetryLines": false,
  "TelemetryBackgroundColor": "#ffffff07",
  "ShowThrottleTelemetry": true,
  "ThrottleLineColor": "#08D41C",
  "ThrottleLineOpacity": 100,
  "ShowBrakeTelemetry": true,
  "BrakeLineColor": "#ff0000",
  "BrakeLineOpacity": 100,
  "ShowABSBrakeTelemetry": true,
  "ABSBrakeTelemetryLine": "LINE",
  "BrakeABSLineColor": "#ffc400",
  "ShowClutchTelemetry": false,
  "CluthLineColor": "#0000FF",
  "ShowSpeedTelemetry": false,
  "SpeedLineColor": "#85C1E9",
  "ShowWheelTelemetry": false,
  "WheelLineColor": "#c4c4c4",
  "VerticalGridLine": "line",
  "HorizontalGridLine": "dashed",
  "MiddleAxisGridLine": "line",
  "ShowPedals": true,
  "PedalBarsStyle": "classic",
  "PedalInputIndicator": "caps",
  "ShowInputValues": true,
  "ShowThrottleBar": true,
  "ShowBrakeBar": true,
  "ShowABSInBar": true,
  "ShowClutchBar": true,
  "gMeter": false,
  "GDot": true,
  "GDotColor": "#AEBBFF",
  "GDotHistoryColor": "#5A78FF",
  "GDotDecay": 3,
  "GDotHistory": 200,
  "GDotRadius": 4,
  "GCurrent": false,
  "GPeak": false,
  "GEnvelope": true,
  "GEnvelopeColor": "#FFFFFF",
  "GEnvelopeLineSize": 1,
  "TopWidget1.Widget": "None",
  "TopWidget1.Theme": "transparent",
  "TopWidget1.IconType": "ICON",
  "TopWidget1.Opacity": 0.8,
  "TopWidget1.BackgroundColorEnabled": false,
  "TopWidget1.BackgroundColor": "#000000",
  "TopWidget1.IconColorEnabled": false,
  "TopWidget1.OverlayLabelOrIconColor": "#444444",
  "TopWidget1.ValueColorEnabled": false,
  "TopWidget1.ValueColor": "#ffffff",
  "TopWidget1.ScrollTextEnabled": false,
  "TopWidget1.FixedWidth": false,
  "TopWidget1.Width": 120,
  "TopWidget2.Widget": "None",
  "TopWidget2.Theme": "transparent",
  "TopWidget2.IconType": "ICON",
  "TopWidget2.Opacity": 0.8,
  "TopWidget2.BackgroundColorEnabled": false,
  "TopWidget2.BackgroundColor": "#000000",
  "TopWidget2.IconColorEnabled": false,
  "TopWidget2.OverlayLabelOrIconColor": "#444444",
  "TopWidget2.ValueColorEnabled": false,
  "TopWidget2.ValueColor": "#ffffff",
  "TopWidget2.ScrollTextEnabled": false,
  "TopWidget2.FixedWidth": false,
  "TopWidget2.Width": 120,
  "TopWidget3.Widget": "None",
  "TopWidget3.Theme": "transparent",
  "TopWidget3.IconType": "ICON",
  "TopWidget3.Opacity": 0.8,
  "TopWidget3.BackgroundColorEnabled": false,
  "TopWidget3.BackgroundColor": "#000000",
  "TopWidget3.IconColorEnabled": false,
  "TopWidget3.OverlayLabelOrIconColor": "#444444",
  "TopWidget3.ValueColorEnabled": false,
  "TopWidget3.ValueColor": "#ffffff",
  "TopWidget3.ScrollTextEnabled": false,
  "TopWidget3.FixedWidth": false,
  "TopWidget3.Width": 120,
  "TopWidget4.Widget": "None",
  "TopWidget4.Theme": "transparent",
  "TopWidget4.IconType": "ICON",
  "TopWidget4.Opacity": 0.8,
  "TopWidget4.BackgroundColorEnabled": false,
  "TopWidget4.BackgroundColor": "#000000",
  "TopWidget4.IconColorEnabled": false,
  "TopWidget4.OverlayLabelOrIconColor": "#444444",
  "TopWidget4.ValueColorEnabled": false,
  "TopWidget4.ValueColor": "#ffffff",
  "TopWidget4.ScrollTextEnabled": false,
  "TopWidget4.FixedWidth": false,
  "TopWidget4.Width": 120,
  "TopWidget5.Widget": "None",
  "TopWidget5.Theme": "transparent",
  "TopWidget5.IconType": "ICON",
  "TopWidget5.Opacity": 0.8,
  "TopWidget5.BackgroundColorEnabled": false,
  "TopWidget5.BackgroundColor": "#000000",
  "TopWidget5.IconColorEnabled": false,
  "TopWidget5.OverlayLabelOrIconColor": "#444444",
  "TopWidget5.ValueColorEnabled": false,
  "TopWidget5.ValueColor": "#ffffff",
  "TopWidget5.ScrollTextEnabled": false,
  "TopWidget5.FixedWidth": false,
  "TopWidget5.Width": 120,
  "BottomWidget1.Widget": "None",
  "BottomWidget1.Theme": "transparent",
  "BottomWidget1.IconType": "ICON",
  "BottomWidget1.Opacity": 0.8,
  "BottomWidget1.BackgroundColorEnabled": false,
  "BottomWidget1.BackgroundColor": "#000000",
  "BottomWidget1.IconColorEnabled": false,
  "BottomWidget1.OverlayLabelOrIconColor": "#444444",
  "BottomWidget1.ValueColorEnabled": false,
  "BottomWidget1.ValueColor": "#ffffff",
  "BottomWidget1.ScrollTextEnabled": false,
  "BottomWidget1.FixedWidth": false,
  "BottomWidget1.Width": 120,
  "BottomWidget2.Widget": "None",
  "BottomWidget2.Theme": "transparent",
  "BottomWidget2.IconType": "ICON",
  "BottomWidget2.Opacity": 0.8,
  "BottomWidget2.BackgroundColorEnabled": false,
  "BottomWidget2.BackgroundColor": "#000000",
  "BottomWidget2.IconColorEnabled": false,
  "BottomWidget2.OverlayLabelOrIconColor": "#444444",
  "BottomWidget2.ValueColorEnabled": false,
  "BottomWidget2.ValueColor": "#ffffff",
  "BottomWidget2.ScrollTextEnabled": false,
  "BottomWidget2.FixedWidth": false,
  "BottomWidget2.Width": 120,
  "BottomWidget3.Widget": "None",
  "BottomWidget3.Theme": "transparent",
  "BottomWidget3.IconType": "ICON",
  "BottomWidget3.Opacity": 0.8,
  "BottomWidget3.BackgroundColorEnabled": false,
  "BottomWidget3.BackgroundColor": "#000000",
  "BottomWidget3.IconColorEnabled": false,
  "BottomWidget3.OverlayLabelOrIconColor": "#444444",
  "BottomWidget3.ValueColorEnabled": false,
  "BottomWidget3.ValueColor": "#ffffff",
  "BottomWidget3.ScrollTextEnabled": false,
  "BottomWidget3.FixedWidth": false,
  "BottomWidget3.Width": 120,
  "BottomWidget4.Widget": "None",
  "BottomWidget4.Theme": "transparent",
  "BottomWidget4.IconType": "ICON",
  "BottomWidget4.Opacity": 0.8,
  "BottomWidget4.BackgroundColorEnabled": false,
  "BottomWidget4.BackgroundColor": "#000000",
  "BottomWidget4.IconColorEnabled": false,
  "BottomWidget4.OverlayLabelOrIconColor": "#444444",
  "BottomWidget4.ValueColorEnabled": false,
  "BottomWidget4.ValueColor": "#ffffff",
  "BottomWidget4.ScrollTextEnabled": false,
  "BottomWidget4.FixedWidth": false,
  "BottomWidget4.Width": 120,
  "BottomWidget5.Widget": "None",
  "BottomWidget5.Theme": "transparent",
  "BottomWidget5.IconType": "ICON",
  "BottomWidget5.Opacity": 0.8,
  "BottomWidget5.BackgroundColorEnabled": false,
  "BottomWidget5.BackgroundColor": "#000000",
  "BottomWidget5.IconColorEnabled": false,
  "BottomWidget5.OverlayLabelOrIconColor": "#444444",
  "BottomWidget5.ValueColorEnabled": false,
  "BottomWidget5.ValueColor": "#ffffff",
  "BottomWidget5.ScrollTextEnabled": false,
  "BottomWidget5.FixedWidth": false,
  "BottomWidget5.Width": 120
};
