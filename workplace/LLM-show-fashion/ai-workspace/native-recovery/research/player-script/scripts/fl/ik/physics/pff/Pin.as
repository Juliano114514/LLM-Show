package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   internal class Pin extends PffJoint
   {
      
      public function Pin(param1:RigidBody, param2:Point, param3:RigidBody, param4:Point)
      {
         super(param1,param2,param3,param4);
         m_isConstrained = false;
         setMinValue(-0.25 * Math.PI);
         setRange(0.5 * Math.PI);
         setHasSpring(false);
         setSpringStrength(0);
      }
      
      override public function getJointType() : int
      {
         return kJointPin;
      }
      
      public function getMinAngle() : Number
      {
         return getMinValue();
      }
      
      public function setMinAngle(param1:Number) : void
      {
         setMinValue(param1);
      }
      
      public function getAngle() : Number
      {
         return getRange();
      }
      
      override public function createConstraints() : Constraint
      {
         var _loc4_:Constraint = null;
         var _loc1_:Constraint = null;
         var _loc2_:PinConstraint = new PinConstraint(this,new Point(1,0));
         _loc2_.setNext(_loc1_);
         _loc1_ = _loc2_;
         var _loc3_:PinConstraint = new PinConstraint(this,new Point(0,1));
         _loc3_.setNext(null);
         _loc2_.setNext(_loc3_);
         if(isConstrained())
         {
            _loc4_ = this.createLimitConstraints();
            if(_loc4_ != null)
            {
               _loc4_.setNext(_loc1_);
               _loc1_ = _loc4_;
            }
         }
         return _loc1_;
      }
      
      public function setAngle(param1:Number) : void
      {
         param1 -= int(param1 / (2 * Math.PI)) * 2 * Math.PI;
         if(param1 < 0)
         {
            param1 += 2 * Math.PI;
         }
         setRange(param1);
      }
      
      public function createLimitConstraints() : Constraint
      {
         var _loc15_:Number = NaN;
         var _loc16_:Number = NaN;
         var _loc17_:Number = NaN;
         var _loc18_:Number = NaN;
         var _loc19_:Number = NaN;
         var _loc20_:Point = null;
         var _loc21_:Point = null;
         var _loc22_:Point = null;
         var _loc23_:Point = null;
         var _loc24_:Point = null;
         var _loc25_:Point = null;
         var _loc26_:Point = null;
         var _loc27_:Number = NaN;
         var _loc28_:Number = NaN;
         var _loc29_:Point = null;
         var _loc30_:Point = null;
         var _loc31_:Array = null;
         var _loc32_:Boolean = false;
         var _loc33_:Boolean = false;
         var _loc34_:Number = NaN;
         var _loc35_:Point = null;
         var _loc36_:Number = NaN;
         var _loc1_:Constraint = null;
         var _loc2_:Number = getMinValue();
         var _loc3_:Number = getRange();
         var _loc4_:Number = m_bodyA.getWorld().getStepSize();
         var _loc5_:Number = _loc2_ + _loc3_;
         if(_loc5_ > 2 * Math.PI)
         {
            _loc5_ -= 2 * Math.PI;
         }
         var _loc6_:Point = new Point(Math.cos(_loc2_),Math.sin(_loc2_));
         var _loc7_:Point = new Point(Math.cos(_loc5_),Math.sin(_loc5_));
         _loc6_ = PffUtils.scaleVec(_loc6_,200);
         _loc7_ = PffUtils.scaleVec(_loc7_,200);
         if(m_bodyB != null)
         {
            _loc6_ = PffUtils.transformVec(m_bodyB.getMatrix(),_loc6_);
            _loc7_ = PffUtils.transformVec(m_bodyB.getMatrix(),_loc7_);
         }
         var _loc8_:Point = new Point(100,0);
         _loc8_ = PffUtils.transformVec(m_bodyA.getMatrix(),_loc8_);
         var _loc9_:Boolean = false;
         var _loc10_:Number = PffUtils.cross(_loc8_,_loc6_);
         var _loc11_:Number = PffUtils.cross(_loc8_,_loc7_);
         if(_loc3_ <= Math.PI)
         {
            _loc9_ = PffUtils.FPSign(_loc10_) > 0 || PffUtils.FPSign(_loc11_) < 0 ? true : false;
         }
         else
         {
            _loc9_ = PffUtils.FPSign(_loc10_) >= 0 && PffUtils.FPSign(_loc11_) <= 0 ? true : false;
         }
         var _loc12_:Point = null;
         var _loc13_:Point = null;
         var _loc14_:Point = null;
         if(_loc9_)
         {
            _loc15_ = Math.abs(PffUtils.vectorAngle(_loc8_,_loc6_));
            _loc16_ = Math.abs(PffUtils.vectorAngle(_loc8_,_loc7_));
            _loc13_ = _loc15_ < _loc16_ ? PffUtils.zCross(_loc6_) : PffUtils.negate(PffUtils.zCross(_loc7_));
            PffUtils.normalize(_loc13_);
            _loc14_ = _loc8_.add(getWorldPointA());
            _loc12_ = getWorldPointB();
            _loc17_ = -PffUtils.dot(_loc12_,_loc13_);
            _loc18_ = PffUtils.dot(_loc14_,_loc13_) + _loc17_;
            _loc19_ = 1 / _loc4_ * -_loc18_;
            _loc1_ = new Constraint(m_bodyA,m_bodyB,0,_loc14_,_loc13_);
            _loc1_.setTargetVelocity(_loc19_);
            _loc1_.setPenalty(true);
         }
         else
         {
            _loc20_ = getWorldPointB();
            _loc21_ = _loc20_.add(_loc6_);
            _loc22_ = _loc20_.add(_loc7_);
            _loc12_ = getWorldPointA().add(_loc8_);
            _loc23_ = new Point(0,0);
            _loc24_ = new Point(0,0);
            _loc25_ = new Point(0,0);
            _loc26_ = PffUtils.scaleVec(m_bodyA.getVelocityAtPoint(_loc12_),_loc4_);
            if(m_bodyB != null)
            {
               _loc23_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc20_),_loc4_);
               _loc24_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc21_),_loc4_);
               _loc25_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc22_),_loc4_);
            }
            _loc29_ = new Point();
            _loc30_ = new Point();
            _loc31_ = [0,new Point()];
            _loc32_ = PffUtils.intersectMovingLines(_loc12_,_loc26_,_loc20_,_loc23_,_loc21_,_loc24_,_loc31_);
            _loc27_ = Number(_loc31_[0]);
            _loc29_ = _loc31_[1];
            _loc33_ = PffUtils.intersectMovingLines(_loc12_,_loc26_,_loc20_,_loc23_,_loc22_,_loc25_,_loc31_);
            _loc28_ = Number(_loc31_[0]);
            _loc30_ = _loc31_[1];
            _loc14_ = new Point();
            _loc13_ = new Point();
            if(_loc32_ && _loc33_)
            {
               if(_loc27_ < _loc28_)
               {
                  _loc34_ = _loc27_;
                  _loc14_ = _loc29_;
                  _loc13_ = PffUtils.zCross(_loc6_);
               }
               else
               {
                  _loc34_ = _loc28_;
                  _loc14_ = _loc30_;
                  _loc13_ = PffUtils.negate(PffUtils.zCross(_loc7_));
               }
            }
            else if(_loc32_)
            {
               _loc34_ = _loc27_;
               _loc14_ = _loc29_;
               _loc13_ = PffUtils.zCross(_loc6_);
            }
            else if(_loc33_)
            {
               _loc34_ = _loc28_;
               _loc14_ = _loc30_;
               _loc13_ = PffUtils.negate(PffUtils.zCross(_loc7_));
            }
            if(_loc32_ || _loc33_)
            {
               PffUtils.normalize(_loc13_);
               _loc35_ = m_bodyA.getVelocityAtPoint(_loc14_);
               if(m_bodyB)
               {
                  _loc35_ = _loc35_.subtract(m_bodyB.getVelocityAtPoint(_loc14_));
               }
               _loc36_ = PffUtils.dot(_loc35_,_loc13_);
               if(PffUtils.FPSign(_loc36_) <= 0)
               {
                  _loc1_ = new Constraint(m_bodyA,m_bodyB,_loc34_,_loc14_,_loc13_);
               }
            }
         }
         return _loc1_;
      }
      
      override public function getSpringForce(param1:Point, param2:Point) : void
      {
         var _loc8_:Point = null;
         var _loc9_:Point = null;
         var _loc3_:Number = getSpringDefaultValue();
         if(getBodyB() != null)
         {
            _loc3_ += getBodyB().getAngle();
         }
         var _loc4_:Point = new Point(Math.cos(getBodyA().getAngle()),Math.sin(getBodyA().getAngle()));
         var _loc5_:Point = new Point(Math.cos(_loc3_),Math.sin(_loc3_));
         _loc4_ = PffUtils.scaleVec(_loc4_,100);
         _loc5_ = PffUtils.scaleVec(_loc5_,100);
         var _loc6_:Point = getBodyA().getPosition().add(_loc4_);
         var _loc7_:Point = PffUtils.scaleVec(getBodyA().getPosition().add(_loc5_).subtract(_loc6_),getSpringStrength());
         if(PffUtils.FPSign(getSpringDamping()) != 0)
         {
            _loc8_ = getBodyA().getVelocityAtPoint(_loc6_);
            _loc9_ = new Point(0,0);
            if(getBodyB() != null)
            {
               _loc9_ = getBodyB().getVelocityAtPoint(_loc6_);
            }
            _loc7_ = _loc7_.subtract(PffUtils.scaleVec(_loc8_.subtract(_loc9_),getSpringDamping()));
         }
         param1.x = _loc7_.x;
         param2.x = _loc6_.x;
         param1.y = _loc7_.y;
         param2.y = _loc6_.y;
      }
   }
}

