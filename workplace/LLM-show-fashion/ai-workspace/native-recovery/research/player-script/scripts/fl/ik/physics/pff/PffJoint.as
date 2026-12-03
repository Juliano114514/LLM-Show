package fl.ik.physics.pff
{
   import flash.geom.Point;
   
   internal class PffJoint extends PffObj
   {
      
      public static var kJointPin:int = 0;
      
      public static var kJointSlider:int = 1;
      
      public static var kJointUndefined:int = -1;
      
      protected var m_objPtA:Point = new Point();
      
      protected var m_objPtB:Point = new Point();
      
      protected var m_bodyA:RigidBody = null;
      
      protected var m_bodyB:RigidBody = null;
      
      protected var m_isConstrained:Boolean = false;
      
      protected var m_minValue:Number = 0;
      
      protected var m_range:Number = 0;
      
      protected var m_hasSpring:Boolean = false;
      
      protected var m_springStrength:Number = 1;
      
      protected var m_springDamping:Number = 0;
      
      protected var m_springDefaultValue:Number = 0;
      
      protected var m_next:PffJoint;
      
      public function PffJoint(param1:RigidBody, param2:Point, param3:RigidBody, param4:Point)
      {
         super();
         if(param1 == null && param3 == null)
         {
            return;
         }
         if(param1 == null)
         {
            this.m_bodyA = param3;
            this.m_objPtA = param4.clone();
            this.m_bodyB = null;
            this.m_objPtB = param2.clone();
         }
         else
         {
            this.m_bodyA = param1;
            this.m_objPtA = param2.clone();
            this.m_bodyB = param3;
            this.m_objPtB = param4.clone();
         }
         this.m_isConstrained = false;
         this.m_minValue = 0;
         this.m_range = 0;
         this.m_next = null;
         this.m_hasSpring = false;
         this.m_springStrength = 0;
         this.m_springDamping = 0;
         this.m_springDefaultValue = 0;
      }
      
      override public function getType() : uint
      {
         return kTypeJoint;
      }
      
      public function getJointType() : int
      {
         return kJointUndefined;
      }
      
      public function getBodyA() : RigidBody
      {
         return this.m_bodyA;
      }
      
      public function setBodyA(param1:RigidBody) : void
      {
         this.m_bodyA = param1;
      }
      
      public function getBodyB() : RigidBody
      {
         return this.m_bodyB;
      }
      
      public function setBodyB(param1:RigidBody) : void
      {
         this.m_bodyB = param1;
      }
      
      public function getObjPointA() : Point
      {
         return this.m_objPtA;
      }
      
      public function getWorldPointA() : Point
      {
         return this.m_bodyA == null ? this.m_objPtA : this.m_bodyA.objToWorld(this.m_objPtA);
      }
      
      public function getObjPointB() : Point
      {
         return this.m_objPtB;
      }
      
      public function getWorldPointB() : Point
      {
         return this.m_bodyB == null ? this.m_objPtB : this.m_bodyB.objToWorld(this.m_objPtB);
      }
      
      public function setPointA(param1:Point) : *
      {
         this.m_objPtA = param1;
      }
      
      public function setPointB(param1:Point) : *
      {
         this.m_objPtB = param1;
      }
      
      public function isConstrained() : Boolean
      {
         return this.m_isConstrained;
      }
      
      public function setConstrained(param1:Boolean) : *
      {
         this.m_isConstrained = param1;
      }
      
      public function getMinValue() : Number
      {
         return this.m_minValue;
      }
      
      public function setMinValue(param1:Number) : void
      {
         this.m_minValue = param1;
      }
      
      public function getRange() : Number
      {
         return this.m_range;
      }
      
      public function setRange(param1:Number) : void
      {
         this.m_range = param1;
      }
      
      public function getNext() : PffJoint
      {
         return this.m_next;
      }
      
      public function setNext(param1:PffJoint) : void
      {
         this.m_next = param1;
      }
      
      public function hasSpring() : Boolean
      {
         return this.m_hasSpring;
      }
      
      public function setHasSpring(param1:Boolean) : *
      {
         this.m_hasSpring = param1;
      }
      
      public function getSpringStrength() : Number
      {
         return this.m_springStrength;
      }
      
      public function setSpringStrength(param1:Number) : *
      {
         this.m_springStrength = param1;
      }
      
      public function getSpringDamping() : Number
      {
         return this.m_springDamping;
      }
      
      public function setSpringDamping(param1:Number) : void
      {
         this.m_springDamping = param1;
      }
      
      public function getSpringDefaultValue() : Number
      {
         return this.m_springDefaultValue;
      }
      
      public function setSpringDefaultValue(param1:Number) : void
      {
         this.m_springDefaultValue = param1;
      }
      
      public function getSpringForce(param1:Point, param2:Point) : void
      {
      }
      
      public function createConstraints() : Constraint
      {
         return null;
      }
   }
}

