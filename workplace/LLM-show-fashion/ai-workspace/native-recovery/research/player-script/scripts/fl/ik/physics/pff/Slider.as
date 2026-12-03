package fl.ik.physics.pff
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   
   internal class Slider extends PffJoint
   {
      
      public static var kDirX:int = 0;
      
      public static var kDirY:int = 1;
      
      private var m_dir:int = kDirX;
      
      public function Slider(param1:RigidBody, param2:Point, param3:RigidBody, param4:Point)
      {
         super(param1,param2,param3,param4);
         if(param1 == null && param3 == null)
         {
            return;
         }
         if(param1 == null)
         {
            m_bodyA = param3;
            m_objPtA = param4.clone();
            m_bodyB = null;
            m_objPtB = param2.clone();
         }
         else
         {
            m_bodyA = param1;
            m_objPtA = param2.clone();
            m_bodyB = param3;
            m_objPtB = param4.clone();
         }
         m_isConstrained = false;
         m_minValue = 0;
         m_range = 0;
         m_next = null;
         m_hasSpring = false;
         m_springStrength = 0;
         m_springDamping = 0;
         m_springDefaultValue = 0;
         setMinValue(-50);
         setRange(100);
      }
      
      override public function getJointType() : int
      {
         return kJointSlider;
      }
      
      public function getDirection() : int
      {
         return this.m_dir;
      }
      
      public function setDirection(param1:int) : *
      {
         this.m_dir = param1;
      }
      
      public function getAxis() : Point
      {
         var _loc1_:Number = 0;
         var _loc2_:Point = new Point(1,0);
         if(getBodyB() != null)
         {
            _loc1_ = getBodyB().getAngle();
            _loc2_ = new Point(Math.cos(_loc1_),Math.sin(_loc1_));
         }
         if(this.getDirection() == kDirY)
         {
            _loc2_ = PffUtils.zCross(_loc2_);
         }
         return _loc2_;
      }
      
      override public function createConstraints() : Constraint
      {
         var _loc5_:Constraint = null;
         var _loc1_:Constraint = null;
         var _loc2_:Number = 0;
         if(getBodyB() != null)
         {
            _loc2_ = getBodyB().getAngle();
         }
         var _loc3_:Point = new Point(Math.cos(_loc2_),Math.sin(_loc2_));
         if(this.getDirection() == kDirX)
         {
            _loc3_ = PffUtils.zCross(_loc3_);
         }
         var _loc4_:SliderConstraint = new SliderConstraint(this,_loc3_);
         _loc4_.setNext(_loc1_);
         _loc1_ = _loc4_;
         if(isConstrained())
         {
            _loc5_ = this.createLimitConstraints();
            if(_loc5_ != null)
            {
               _loc5_.setNext(_loc1_);
               _loc1_ = _loc5_;
            }
         }
         return _loc1_;
      }
      
      public function createLimitConstraints() : Constraint
      {
         var _loc15_:Number = NaN;
         var _loc26_:Number = NaN;
         var _loc27_:Number = NaN;
         var _loc33_:Point = null;
         var _loc34_:Point = null;
         var _loc35_:Number = NaN;
         var _loc36_:Point = null;
         var _loc37_:Number = NaN;
         var _loc1_:Constraint = null;
         var _loc2_:Number = m_bodyA.getWorld().getStepSize();
         var _loc3_:Number = getMinValue();
         var _loc4_:Number = getRange();
         var _loc5_:Number = _loc3_ + _loc4_;
         var _loc6_:Point = this.getAxis();
         var _loc7_:Point = _loc6_.clone();
         _loc7_.x = -_loc7_.x;
         _loc7_.y = -_loc7_.y;
         var _loc8_:Point = getWorldPointB();
         var _loc9_:Point = _loc8_.add(PffUtils.scaleVec(_loc6_,_loc3_));
         var _loc10_:Point = _loc8_.add(PffUtils.scaleVec(_loc6_,_loc5_));
         var _loc11_:Point = getWorldPointA();
         var _loc12_:Number = -PffUtils.dot(_loc6_,_loc9_);
         var _loc13_:Number = PffUtils.dot(_loc6_,_loc11_) + _loc12_;
         var _loc14_:int = PffUtils.FPSign(_loc13_);
         if(_loc14_ < 0)
         {
            _loc15_ = 1 / _loc2_ * -_loc13_;
            _loc1_ = new Constraint(m_bodyA,m_bodyB,0,_loc11_,_loc6_);
            _loc1_.setTargetVelocity(_loc15_);
            _loc1_.setPenalty(true);
            return _loc1_;
         }
         _loc12_ = -PffUtils.dot(_loc7_,_loc10_);
         _loc13_ = PffUtils.dot(_loc7_,_loc11_) + _loc12_;
         _loc14_ = PffUtils.FPSign(_loc13_);
         if(_loc14_ < 0)
         {
            _loc15_ = 1 / _loc2_ * -_loc13_;
            _loc1_ = new Constraint(m_bodyA,m_bodyB,0,_loc11_,_loc7_);
            _loc1_.setTargetVelocity(_loc15_);
            _loc1_.setPenalty(true);
            return _loc1_;
         }
         var _loc16_:Point = PffUtils.scaleVec(PffUtils.zCross(_loc6_),100);
         var _loc17_:Point = _loc9_.add(_loc16_);
         var _loc18_:* = _loc9_.subtract(_loc16_);
         var _loc19_:Point = _loc10_.add(_loc16_);
         var _loc20_:* = _loc10_.subtract(_loc16_);
         var _loc21_:Point = PffUtils.scaleVec(m_bodyA.getVelocityAtPoint(_loc11_),_loc2_);
         var _loc22_:Point = new Point(0,0);
         var _loc23_:Point = new Point(0,0);
         var _loc24_:Point = new Point(0,0);
         var _loc25_:Point = new Point(0,0);
         if(m_bodyB != null)
         {
            _loc22_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc17_),_loc2_);
            _loc23_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc18_),_loc2_);
            _loc24_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc19_),_loc2_);
            _loc25_ = PffUtils.scaleVec(m_bodyB.getVelocityAtPoint(_loc20_),_loc2_);
         }
         var _loc28_:Point = new Point();
         var _loc29_:Point = new Point();
         var _loc30_:Array = [0,new Point()];
         var _loc31_:Boolean = PffUtils.intersectMovingLines(_loc11_,_loc21_,_loc17_,_loc22_,_loc18_,_loc23_,_loc30_);
         var _loc32_:Boolean = false;
         _loc26_ = Number(_loc30_[0]);
         _loc28_ = _loc30_[1];
         if(!_loc31_)
         {
            _loc32_ = PffUtils.intersectMovingLines(_loc11_,_loc21_,_loc19_,_loc24_,_loc20_,_loc25_,_loc30_);
            _loc27_ = Number(_loc30_[0]);
            _loc29_ = _loc30_[1];
         }
         if(_loc31_ || _loc32_)
         {
            _loc33_ = _loc6_.clone();
            _loc34_ = _loc28_.clone();
            _loc35_ = _loc26_;
            if(_loc32_)
            {
               _loc33_ = _loc7_;
               _loc34_ = _loc29_;
               _loc35_ = _loc27_;
            }
            _loc36_ = m_bodyA.getVelocityAtPoint(_loc34_);
            if(m_bodyB)
            {
               _loc36_ = _loc36_.subtract(m_bodyB.getVelocityAtPoint(_loc34_));
            }
            _loc37_ = PffUtils.dot(_loc36_,_loc33_);
            if(PffUtils.FPSign(_loc37_) <= 0)
            {
               _loc1_ = new Constraint(m_bodyA,m_bodyB,_loc35_,_loc34_,_loc33_);
            }
         }
         return _loc1_;
      }
      
      override public function getSpringForce(param1:Point, param2:Point) : void
      {
         var _loc6_:Point = null;
         var _loc7_:Point = null;
         if(!hasSpring())
         {
            param1.x = 0;
            param1.y = 0;
            param2.x = 0;
            param2.y = 0;
            return;
         }
         var _loc3_:Point = getWorldPointB();
         var _loc4_:Point = getWorldPointA();
         param2.x = _loc4_.x;
         param2.y = _loc4_.y;
         var _loc5_:Point = PffUtils.scaleVec(_loc3_.subtract(_loc4_),getSpringStrength());
         param1.x = _loc5_.x;
         param1.y = _loc5_.y;
         if(PffUtils.FPSign(getSpringDamping()) != 0)
         {
            _loc6_ = getBodyA().getVelocityAtPoint(param2);
            _loc7_ = new Point(0,0);
            if(getBodyB() != null)
            {
               _loc7_ = getBodyB().getVelocityAtPoint(param2);
            }
            _loc5_ = PffUtils.scaleVec(_loc6_.subtract(_loc7_),getSpringDamping());
            param1.x -= _loc5_.x;
            param1.y -= _loc5_.y;
         }
      }
   }
}

