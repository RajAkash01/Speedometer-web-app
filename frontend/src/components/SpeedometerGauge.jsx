import React from 'react';
import ReactSpeedometer from 'react-d3-speedometer';

function SpeedometerGauge({ speed }) {
  return (
    <div className="speedometer-container">
      <ReactSpeedometer
        value={speed}
        minValue={0}
        maxValue={240}
        segments={6}
        segmentColors={[
          '#2ecc71',
          '#27ae60',
          '#f1c40f',
          '#e67e22',
          '#e74c3c',
          '#c0392b',
        ]}
        needleColor="#2c3e50"
        needleTransitionDuration={600}
        needleTransition="easeElastic"
        currentValueText={`${speed.toFixed(1)} km/h`}
        textColor="#ecf0f1"
        width={400}
        height={250}
        ringWidth={40}
      />
    </div>
  );
}

export default SpeedometerGauge;
